import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { isDemoMode, demoModeResponse } from "@/lib/demo";

export async function POST(request: Request) {
  if (isDemoMode) {
    return demoModeResponse();
  }

  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { businessId, name, description, duration, price, isActive } =
      await request.json();

    const business = await prisma.business.findUnique({
      where: { id: businessId, ownerId: session.user.id },
    });

    if (!business) {
      return NextResponse.json({ error: "Business not found" }, { status: 404 });
    }

    const service = await prisma.service.create({
      data: {
        name,
        description,
        duration,
        price,
        isActive,
        businessId,
      },
    });

    return NextResponse.json(service, { status: 201 });
  } catch (error) {
    console.error("Create service error:", error);
    return NextResponse.json(
      { error: "Failed to create service" },
      { status: 500 }
    );
  }
}
