import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { name, description, address, phone } = await request.json();

    const existingBusiness = await prisma.business.findUnique({
      where: { ownerId: session.user.id },
    });

    if (existingBusiness) {
      return NextResponse.json(
        { error: "Business already exists" },
        { status: 400 }
      );
    }

    const slug = name
      .toLowerCase()
      .replace(/[^a-z0-9\u3040-\u309f\u30a0-\u30ff\u4e00-\u9faf]+/g, "-")
      .replace(/(^-|-$)/g, "");

    const business = await prisma.business.create({
      data: {
        name,
        slug: `${slug}-${session.user.id.slice(0, 6)}`,
        description,
        address,
        phone,
        ownerId: session.user.id,
      },
    });

    return NextResponse.json(business, { status: 201 });
  } catch (error) {
    console.error("Create business error:", error);
    return NextResponse.json(
      { error: "Failed to create business" },
      { status: 500 }
    );
  }
}
