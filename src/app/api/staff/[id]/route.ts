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
    const { name, email, phone, isActive, schedules } = await request.json();

    const staff = await prisma.staff.findUnique({
      where: { id },
      include: { business: true },
    });

    if (!staff || staff.business.ownerId !== session.user.id) {
      return NextResponse.json({ error: "Staff not found" }, { status: 404 });
    }

    // Delete existing schedules and create new ones
    await prisma.schedule.deleteMany({ where: { staffId: id } });

    const updatedStaff = await prisma.staff.update({
      where: { id },
      data: {
        name,
        email,
        phone,
        isActive,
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

    return NextResponse.json(updatedStaff);
  } catch (error) {
    console.error("Update staff error:", error);
    return NextResponse.json(
      { error: "Failed to update staff" },
      { status: 500 }
    );
  }
}

export async function DELETE(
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

    const staff = await prisma.staff.findUnique({
      where: { id },
      include: { business: true },
    });

    if (!staff || staff.business.ownerId !== session.user.id) {
      return NextResponse.json({ error: "Staff not found" }, { status: 404 });
    }

    await prisma.staff.delete({ where: { id } });

    return NextResponse.json({ message: "Staff deleted" });
  } catch (error) {
    console.error("Delete staff error:", error);
    return NextResponse.json(
      { error: "Failed to delete staff" },
      { status: 500 }
    );
  }
}
