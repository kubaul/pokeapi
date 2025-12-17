import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getUserFromRequest } from "@/lib/auth";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const page = parseInt(searchParams.get("page") || "1");
    const limit = Math.min(parseInt(searchParams.get("limit") || "20"), 100);
    const type = searchParams.get("type");
    const search = searchParams.get("search");

    const skip = (page - 1) * limit;

    // Build where clause
    const where: { name?: { contains: string }; types?: { contains: string } } =
      {};

    if (search) {
      where.name = { contains: search };
    }

    if (type) {
      where.types = { contains: type };
    }

    // Get user if authenticated (to check caught status)
    const user = getUserFromRequest(request);
    let caughtIds: number[] = [];

    if (user) {
      const caught = await prisma.caughtPokemon.findMany({
        where: { userId: user.userId },
        select: { pokemonId: true },
      });
      caughtIds = caught.map((c) => c.pokemonId);
    }

    // Get total count
    const total = await prisma.pokemon.count({ where });

    // Get Pokemon
    const pokemon = await prisma.pokemon.findMany({
      where,
      skip,
      take: limit,
      orderBy: { id: "asc" },
    });

    const data = pokemon.map((p) => ({
      id: p.id,
      name: p.name,
      types: JSON.parse(p.types),
      imageUrl: p.imageUrl,
      caught: caughtIds.includes(p.id),
    }));

    return NextResponse.json({
      data,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Get Pokemon list error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
