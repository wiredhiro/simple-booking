"use client";

export function DemoBanner() {
  const isDemoMode = process.env.NEXT_PUBLIC_DEMO_MODE === "true";

  if (!isDemoMode) {
    return null;
  }

  return (
    <div className="bg-amber-500 text-amber-950 text-center py-2 px-4 text-sm font-medium">
      デモモードで動作中 - データの追加・編集・削除はできません
    </div>
  );
}
