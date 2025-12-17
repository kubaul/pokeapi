import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getUserFromRequest } from "@/lib/auth";

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ pokemonId: string }> }
) {
  try {
    const user = getUserFromRequest(request);

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { pokemonId } = await params;
    const id = parseInt(pokemonId);

    if (isNaN(id)) {
      return NextResponse.json(
        { error: "Invalid Pokemon ID" },
        { status: 400 }
      );
    }

    // Check if caught
    const caught = await prisma.caughtPokemon.findUnique({
      where: {
        userId_pokemonId: {
          userId: user.userId,
          pokemonId: id,
        },
      },
    });

    if (!caught) {
      return NextResponse.json(
        { error: "Pokemon not in your Pokedex" },
        { status: 404 }
      );
    }

    await prisma.caughtPokemon.delete({
      where: {
        userId_pokemonId: {
          userId: user.userId,
          pokemonId: id,
        },
      },
    });

    return NextResponse.json({ message: "Pokemon removed from Pokedex" });
  } catch (error) {
    console.error("Remove from Pokedex error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
