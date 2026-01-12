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

    const { businessId, name, email, phone, isActive, schedules } = await request.json();

    const business = await prisma.business.findUnique({
      where: { id: businessId, ownerId: session.user.id },
    });

    if (!business) {
      return NextResponse.json({ error: "Business not found" }, { status: 404 });
    }

    const staff = await prisma.staff.create({
      data: {
        name,
        email,
        phone,
        isActive,
        businessId,
        schedules: {
          create: schedules.map((s: { dayOfWeek: number; startTime: string; endTime: string; isActive: boolean }) => ({
            dayOfWeek: s.dayOfWeek,
            startTime: s.startTime,
            endTime: s.endTime,
            isActive: s.isActive,
          })),
        },
      },
      include: { schedules: true },
    });

    return NextResponse.json(staff, { status: 201 });
  } catch (error) {
    console.error("Create staff error:", error);
    return NextResponse.json(
      { error: "Failed to create staff" },
      { status: 500 }
    );
  }
}
