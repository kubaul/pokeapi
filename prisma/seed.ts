import { PrismaClient } from "@prisma/client";
import * as fs from "fs";
import * as path from "path";

const prisma = new PrismaClient();

const TOTAL_POKEMON = 251; // Gen 1 + Gen 2
const POKEAPI_BASE = "https://pokeapi.co/api/v2";
const IMAGE_BASE_URL =
  "https://www.pokemon.com/static-assets/content-assets/cms2/img/pokedex/full";

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function padNumber(num: number): string {
  return num.toString().padStart(3, "0");
}

async function downloadImage(
  pokemonId: number,
  outputDir: string
): Promise<string> {
  const paddedId = padNumber(pokemonId);
  const imageUrl = `${IMAGE_BASE_URL}/${paddedId}.png`;
  const localPath = `/pokemon/${paddedId}.png`;
  const fullPath = path.join(outputDir, `${paddedId}.png`);

  if (fs.existsSync(fullPath)) {
    console.log(`  Image already cached: ${paddedId}.png`);
    return localPath;
  }

  try {
    const response = await fetch(imageUrl);
    if (!response.ok) {
      console.log(
        `  Failed to download image for #${pokemonId}: ${response.status}`
      );
      return localPath;
    }
    const buffer = await response.arrayBuffer();
    fs.writeFileSync(fullPath, Buffer.from(buffer));
    console.log(`  Downloaded: ${paddedId}.png`);
  } catch (error) {
    console.log(`  Error downloading image for #${pokemonId}:`, error);
  }

  return localPath;
}

interface PokeAPIResponse {
  id: number;
  name: string;
  height: number;
  weight: number;
  types: { type: { name: string } }[];
  abilities: { ability: { name: string }; is_hidden: boolean }[];
  species: { url: string };
}

interface PokeAPISpecies {
  genera: { genus: string; language: { name: string } }[];
  flavor_text_entries: { flavor_text: string; language: { name: string } }[];
  evolution_chain: { url: string };
}

interface PokeAPIEvolutionChain {
  chain: EvolutionNode;
}

interface EvolutionNode {
  species: { name: string; url: string };
  evolves_to: EvolutionNode[];
}

// Type effectiveness for weaknesses
const TYPE_WEAKNESSES: Record<string, string[]> = {
  normal: ["fighting"],
  fire: ["water", "ground", "rock"],
  water: ["electric", "grass"],
  electric: ["ground"],
  grass: ["fire", "ice", "poison", "flying", "bug"],
  ice: ["fire", "fighting", "rock", "steel"],
  fighting: ["flying", "psychic", "fairy"],
  poison: ["ground", "psychic"],
  ground: ["water", "grass", "ice"],
  flying: ["electric", "ice", "rock"],
  psychic: ["bug", "ghost", "dark"],
  bug: ["fire", "flying", "rock"],
  rock: ["water", "grass", "fighting", "ground", "steel"],
  ghost: ["ghost", "dark"],
  dragon: ["ice", "dragon", "fairy"],
  dark: ["fighting", "bug", "fairy"],
  steel: ["fire", "fighting", "ground"],
  fairy: ["poison", "steel"],
};

function getWeaknesses(types: string[]): string[] {
  const weaknessSet = new Set<string>();
  for (const type of types) {
    const weaknesses = TYPE_WEAKNESSES[type.toLowerCase()] || [];
    weaknesses.forEach((w) => weaknessSet.add(w));
  }
  return Array.from(weaknessSet).map(
    (w) => w.charAt(0).toUpperCase() + w.slice(1)
  );
}

function extractEvolutionIds(chain: EvolutionNode): number[] {
  const ids: number[] = [];

  function traverse(node: EvolutionNode) {
    const urlParts = node.species.url.split("/");
    const id = parseInt(urlParts[urlParts.length - 2]);
    if (id <= TOTAL_POKEMON) {
      ids.push(id);
    }
    for (const evolution of node.evolves_to) {
      traverse(evolution);
    }
  }

  traverse(chain);
  return ids.sort((a, b) => a - b);
}

async function fetchPokemonData(id: number): Promise<{
  name: string;
  category: string;
  height: string;
  weight: string;
  types: string[];
  weaknesses: string[];
  abilities: { name: string; description: string }[];
  evolutions: number[];
  description: string;
} | null> {
  try {
    // Fetch basic Pokemon data
    const pokemonRes = await fetch(`${POKEAPI_BASE}/pokemon/${id}`);
    if (!pokemonRes.ok) return null;
    const pokemon: PokeAPIResponse = await pokemonRes.json();

    // Fetch species data
    const speciesRes = await fetch(pokemon.species.url);
    if (!speciesRes.ok) return null;
    const species: PokeAPISpecies = await speciesRes.json();

    // Get category (genus)
    const genusEntry = species.genera.find((g) => g.language.name === "en");
    const category = genusEntry?.genus.replace(" Pokémon", "") || "Unknown";

    // Get description
    const flavorEntry = species.flavor_text_entries.find(
      (f) => f.language.name === "en"
    );
    const description = flavorEntry?.flavor_text
      .replace(/\f/g, " ")
      .replace(/\n/g, " ")
      .replace(/\s+/g, " ")
      .trim() || "No description available.";

    // Get types
    const types = pokemon.types.map(
      (t) => t.type.name.charAt(0).toUpperCase() + t.type.name.slice(1)
    );

    // Get weaknesses
    const weaknesses = getWeaknesses(types);

    // Get abilities
    const abilities = pokemon.abilities.map((a) => ({
      name: a.ability.name
        .split("-")
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(" "),
      description: a.is_hidden ? "Hidden Ability" : "",
    }));

    // Get evolution chain
    let evolutions: number[] = [id];
    try {
      const evoRes = await fetch(species.evolution_chain.url);
      if (evoRes.ok) {
        const evoData: PokeAPIEvolutionChain = await evoRes.json();
        evolutions = extractEvolutionIds(evoData.chain);
      }
    } catch {
      // Keep default
    }

    // Format height (decimeters to feet/inches)
    const heightM = pokemon.height / 10;
    const heightFeet = Math.floor(heightM * 3.28084);
    const heightInches = Math.round((heightM * 3.28084 - heightFeet) * 12);
    const height = `${heightFeet}' ${heightInches.toString().padStart(2, "0")}"`;

    // Format weight (hectograms to lbs)
    const weightLbs = (pokemon.weight / 10) * 2.20462;
    const weight = `${weightLbs.toFixed(1)} lbs`;

    return {
      name: pokemon.name.charAt(0).toUpperCase() + pokemon.name.slice(1),
      category,
      height,
      weight,
      types,
      weaknesses,
      abilities,
      evolutions,
      description,
    };
  } catch (error) {
    console.log(`  Error fetching Pokemon #${id}:`, error);
    return null;
  }
}

async function seedPokemon(startId: number = 1, endId: number = TOTAL_POKEMON) {
  const publicDir = path.join(process.cwd(), "public", "pokemon");

  if (!fs.existsSync(publicDir)) {
    fs.mkdirSync(publicDir, { recursive: true });
  }

  console.log(`\nSeeding Pokemon #${startId} to #${endId}...\n`);

  for (let id = startId; id <= endId; id++) {
    // Check if already in database
    const existing = await prisma.pokemon.findUnique({ where: { id } });
    if (existing) {
      console.log(`[${id}/${endId}] Already exists, skipping...`);
      continue;
    }

    console.log(`[${id}/${endId}] Fetching data...`);

    // Download image
    const imageUrl = await downloadImage(id, publicDir);

    // Fetch data from PokeAPI
    const data = await fetchPokemonData(id);

    if (data) {
      await prisma.pokemon.create({
        data: {
          id,
          name: data.name,
          category: data.category,
          height: data.height,
          weight: data.weight,
          types: JSON.stringify(data.types),
          weaknesses: JSON.stringify(data.weaknesses),
          abilities: JSON.stringify(data.abilities),
          evolutions: JSON.stringify(data.evolutions),
          description: data.description,
          imageUrl,
        },
      });
      console.log(`  Saved: ${data.name}`);
    } else {
      console.log(`  Failed to fetch data for #${id}`);
    }

    // Rate limiting
    await delay(200);
  }

  console.log("\nSeeding completed!");
}

async function main() {
  console.log("Starting Pokemon database seed...");
  console.log("Using PokeAPI (https://pokeapi.co) for data");
  console.log("Images from pokemon.com");
  console.log("");

  // Clear existing data
  console.log("Clearing existing Pokemon data...");
  await prisma.caughtPokemon.deleteMany({});
  await prisma.pokemon.deleteMany({});

  await seedPokemon(1, TOTAL_POKEMON);

  const count = await prisma.pokemon.count();
  console.log(`\nTotal Pokemon in database: ${count}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
