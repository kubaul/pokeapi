import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getUserFromRequest } from "@/lib/auth";

export async function GET(request: NextRequest) {
  try {
    const user = getUserFromRequest(request);

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const caught = await prisma.caughtPokemon.findMany({
      where: { userId: user.userId },
      include: {
        pokemon: true,
      },
      orderBy: { caughtAt: "desc" },
    });

    const total = await prisma.pokemon.count();

    const data = caught.map((c) => ({
      pokemonId: c.pokemonId,
      nickname: c.nickname,
      caughtAt: c.caughtAt,
      pokemon: {
        id: c.pokemon.id,
        name: c.pokemon.name,
        types: JSON.parse(c.pokemon.types),
        imageUrl: c.pokemon.imageUrl,
      },
    }));

    return NextResponse.json({
      data,
      stats: {
        caught: caught.length,
        total,
        percentage: Math.round((caught.length / total) * 10000) / 100,
      },
    });
  } catch (error) {
    console.error("Get Pokedex error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = getUserFromRequest(request);

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { pokemonId, nickname } = body;

    if (!pokemonId || typeof pokemonId !== "number") {
      return NextResponse.json(
        { error: "pokemonId is required and must be a number" },
        { status: 400 }
      );
    }

    // Check if Pokemon exists
    const pokemon = await prisma.pokemon.findUnique({
      where: { id: pokemonId },
    });

    if (!pokemon) {
      return NextResponse.json(
        { error: "Pokemon not found" },
        { status: 404 }
      );
    }

    // Check if already caught
    const existing = await prisma.caughtPokemon.findUnique({
      where: {
        userId_pokemonId: {
          userId: user.userId,
          pokemonId,
        },
      },
    });

    if (existing) {
      return NextResponse.json(
        { error: "Pokemon already caught" },
        { status: 409 }
      );
    }

    const caught = await prisma.caughtPokemon.create({
      data: {
        userId: user.userId,
        pokemonId,
        nickname: nickname || null,
      },
      include: {
        pokemon: true,
      },
    });

    return NextResponse.json(
      {
        pokemonId: caught.pokemonId,
        nickname: caught.nickname,
        caughtAt: caught.caughtAt,
        pokemon: {
          id: caught.pokemon.id,
          name: caught.pokemon.name,
          types: JSON.parse(caught.pokemon.types),
          imageUrl: caught.pokemon.imageUrl,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Add to Pokedex error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
