import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { format, startOfDay, endOfDay, addMinutes } from "date-fns";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const staffId = searchParams.get("staffId");
    const dateStr = searchParams.get("date");
    const duration = parseInt(searchParams.get("duration") || "60");

    if (!staffId || !dateStr) {
      return NextResponse.json(
        { error: "Missing required parameters" },
        { status: 400 }
      );
    }

    const date = new Date(dateStr);
    const dayStart = startOfDay(date);
    const dayEnd = endOfDay(date);

    const bookings = await prisma.booking.findMany({
      where: {
        staffId,
        status: { in: ["PENDING", "CONFIRMED"] },
        startTime: { gte: dayStart },
        endTime: { lte: dayEnd },
      },
      orderBy: { startTime: "asc" },
    });

    // Generate list of booked time slots
    const bookedSlots: string[] = [];

    for (const booking of bookings) {
      const startTime = new Date(booking.startTime);
      const endTime = new Date(booking.endTime);

      // Mark all slots that would overlap with this booking
      let current = new Date(dayStart);
      current.setHours(0, 0, 0, 0);

      for (let hour = 0; hour < 24; hour++) {
        for (let minute = 0; minute < 60; minute += 30) {
          current.setHours(hour, minute, 0, 0);
          const slotEnd = addMinutes(current, duration);

          // Check if this slot would overlap with the booking
          if (current < endTime && slotEnd > startTime) {
            bookedSlots.push(format(current, "HH:mm"));
          }
        }
      }
    }

    return NextResponse.json({ bookedSlots: Array.from(new Set(bookedSlots)) });
  } catch (error) {
    console.error("Get available slots error:", error);
    return NextResponse.json(
      { error: "Failed to get available slots" },
      { status: 500 }
    );
  }
}
