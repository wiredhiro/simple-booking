import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { BookingForm } from "./booking-form";
import { Scissors } from "lucide-react";

interface BookingPageProps {
  params: Promise<{ slug: string }>;
}

export default async function BookingPage({ params }: BookingPageProps) {
  const { slug } = await params;

  const business = await prisma.business.findUnique({
    where: { slug },
    include: {
      staff: {
        where: { isActive: true },
        include: {
          schedules: {
            where: { isActive: true },
          },
        },
      },
      services: {
        where: { isActive: true },
      },
    },
  });

  if (!business) {
    notFound();
  }

  // 予約可能かチェック
  const canBook = business.staff.length > 0 && business.services.length > 0;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-2">
            <Scissors className="h-6 w-6 text-primary" />
            <span className="font-bold">{business.name}</span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto">
          <h1 className="text-2xl font-bold mb-2">予約</h1>
          <p className="text-muted-foreground mb-8">
            ご希望の日時・メニュー・スタッフをお選びください
          </p>

          {!canBook ? (
            <div className="bg-white rounded-lg border p-8 text-center">
              <p className="text-muted-foreground">
                現在、予約を受け付けておりません。
              </p>
            </div>
          ) : (
            <BookingForm
              businessId={business.id}
              businessSlug={business.slug}
              staff={business.staff}
              services={business.services}
            />
          )}
        </div>
      </main>
    </div>
  );
}
