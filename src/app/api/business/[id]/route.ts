import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { isDemoMode, demoModeResponse } from "@/lib/demo";

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  if (isDemoMode) {
    return demoModeResponse();
  }

  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const { name, description, address, phone } = await request.json();

    const business = await prisma.business.findUnique({
      where: { id },
    });

    if (!business || business.ownerId !== session.user.id) {
      return NextResponse.json({ error: "Business not found" }, { status: 404 });
    }

    const updatedBusiness = await prisma.business.update({
      where: { id },
      data: {
        name,
        description,
        address,
        phone,
      },
    });

    return NextResponse.json(updatedBusiness);
  } catch (error) {
    console.error("Update business error:", error);
    return NextResponse.json(
      { error: "Failed to update business" },
      { status: 500 }
    );
  }
}
