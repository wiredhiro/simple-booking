import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isDemoMode, demoModeResponse } from "@/lib/demo";

export async function POST(request: Request) {
  if (isDemoMode) {
    return demoModeResponse();
  }

  try {
    const {
      businessId,
      staffId,
      serviceId,
      startTime,
      endTime,
      customerName,
      customerEmail,
      customerPhone,
      note,
    } = await request.json();

    // サロン向け：スタッフの重複チェック
    if (staffId) {
      const existingBooking = await prisma.booking.findFirst({
        where: {
          staffId,
          status: { in: ["PENDING", "CONFIRMED"] },
          OR: [
            {
              AND: [
                { startTime: { lte: new Date(startTime) } },
                { endTime: { gt: new Date(startTime) } },
              ],
            },
            {
              AND: [
                { startTime: { lt: new Date(endTime) } },
                { endTime: { gte: new Date(endTime) } },
              ],
            },
            {
              AND: [
                { startTime: { gte: new Date(startTime) } },
                { endTime: { lte: new Date(endTime) } },
              ],
            },
          ],
        },
      });

      if (existingBooking) {
        return NextResponse.json(
          { error: "この時間帯は既に予約が入っています" },
          { status: 400 }
        );
      }
    }

    const booking = await prisma.booking.create({
      data: {
        businessId,
        staffId: staffId || null,
        serviceId: serviceId || null,
        startTime: new Date(startTime),
        endTime: new Date(endTime),
        customerName,
        customerEmail,
        customerPhone,
        note,
        status: "PENDING",
      },
    });

    return NextResponse.json(booking, { status: 201 });
  } catch (error) {
    console.error("Create booking error:", error);
    return NextResponse.json(
      { error: "Failed to create booking" },
      { status: 500 }
    );
  }
}
