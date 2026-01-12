import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { ja } from "date-fns/locale";
import { BookingActions } from "./booking-actions";

export default async function BookingsPage() {
  const session = await auth();

  const business = await prisma.business.findUnique({
    where: { ownerId: session!.user.id },
    include: {
      bookings: {
        include: {
          service: true,
          staff: true,
        },
        orderBy: { startTime: "desc" },
        take: 100,
      },
    },
  });

  if (!business) {
    redirect("/dashboard/settings");
  }

  const statusColors: Record<string, "default" | "secondary" | "destructive" | "success" | "warning"> = {
    PENDING: "warning",
    CONFIRMED: "success",
    CANCELLED: "destructive",
    COMPLETED: "secondary",
  };

  const statusLabels: Record<string, string> = {
    PENDING: "未確認",
    CONFIRMED: "確認済み",
    CANCELLED: "キャンセル",
    COMPLETED: "完了",
  };

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold">予約管理</h1>
        <p className="text-muted-foreground">
          予約の確認・ステータス変更
        </p>
      </div>

      {business.bookings.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground">
              予約がまだありません
            </p>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>予約一覧</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {business.bookings.map((booking) => (
                <div
                  key={booking.id}
                  className="flex items-center justify-between p-4 border rounded-lg"
                >
                  <div className="flex items-center gap-4">
                    <div className="text-center min-w-[80px]">
                      <p className="text-sm text-muted-foreground">
                        {format(new Date(booking.startTime), "M/d", { locale: ja })}
                      </p>
                      <p className="text-lg font-bold">
                        {format(new Date(booking.startTime), "HH:mm")}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        〜{format(new Date(booking.endTime), "HH:mm")}
                      </p>
                    </div>
                    <div>
                      <p className="font-medium">{booking.customerName}</p>
                      <p className="text-sm text-muted-foreground">
                        {booking.service?.name ?? "サービス未設定"} / {booking.staff?.name ?? "スタッフ未設定"}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {booking.customerEmail}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge variant={statusColors[booking.status]}>
                      {statusLabels[booking.status]}
                    </Badge>
                    <BookingActions
                      bookingId={booking.id}
                      currentStatus={booking.status}
                    />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
