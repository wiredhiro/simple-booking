import { NextResponse } from "next/server";

export const isDemoMode = process.env.DEMO_MODE === "true";

export const DEMO_MODE_MESSAGE = "デモモードのため、この操作は無効です";

export function demoModeResponse() {
  return NextResponse.json(
    {
      error: DEMO_MODE_MESSAGE,
      demoMode: true
    },
    { status: 403 }
  );
}
