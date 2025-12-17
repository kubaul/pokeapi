import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getUserFromRequest } from "@/lib/auth";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const pokemonId = parseInt(id);

    if (isNaN(pokemonId)) {
      return NextResponse.json(
        { error: "Invalid Pokemon ID" },
        { status: 400 }
      );
    }

    const pokemon = await prisma.pokemon.findUnique({
      where: { id: pokemonId },
    });

    if (!pokemon) {
      return NextResponse.json(
        { error: "Pokemon not found" },
        { status: 404 }
      );
    }

    // Check if caught by current user
    const user = getUserFromRequest(request);
    let caught = false;

    if (user) {
      const caughtPokemon = await prisma.caughtPokemon.findUnique({
        where: {
          userId_pokemonId: {
            userId: user.userId,
            pokemonId,
          },
        },
      });
      caught = !!caughtPokemon;
    }

    return NextResponse.json({
      id: pokemon.id,
      name: pokemon.name,
      category: pokemon.category,
      height: pokemon.height,
      weight: pokemon.weight,
      types: JSON.parse(pokemon.types),
      weaknesses: JSON.parse(pokemon.weaknesses),
      abilities: JSON.parse(pokemon.abilities),
      evolutions: JSON.parse(pokemon.evolutions),
      description: pokemon.description,
      imageUrl: pokemon.imageUrl,
      caught,
    });
  } catch (error) {
    console.error("Get Pokemon error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
