import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar, Users, Clock, TrendingUp } from "lucide-react";
import { format } from "date-fns";
import { ja } from "date-fns/locale";
import Link from "next/link";

export default async function DashboardPage() {
  const session = await auth();

  const business = await prisma.business.findUnique({
    where: { ownerId: session!.user.id },
    include: {
      bookings: {
        where: {
          startTime: {
            gte: new Date(new Date().setHours(0, 0, 0, 0)),
            lt: new Date(new Date().setHours(23, 59, 59, 999)),
          },
        },
        include: {
          service: true,
          staff: true,
        },
        orderBy: { startTime: "asc" },
      },
      staff: true,
      services: true,
    },
  });

  if (!business) {
    return (
      <div className="p-8">
        <Card>
          <CardHeader>
            <CardTitle>店舗を設定してください</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground mb-4">
              予約を受け付けるには、まず店舗情報を設定してください。
            </p>
            <Link href="/dashboard/settings">
              <Button>設定へ進む</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  const todayBookings = business.bookings;
  const pendingCount = todayBookings.filter((b) => b.status === "PENDING").length;
  const confirmedCount = todayBookings.filter((b) => b.status === "CONFIRMED").length;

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
        <h1 className="text-2xl font-bold">ダッシュボード</h1>
        <p className="text-muted-foreground">
          {format(new Date(), "yyyy年M月d日 (EEEE)", { locale: ja })}
        </p>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">本日の予約</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{todayBookings.length}</div>
            <p className="text-xs text-muted-foreground">
              未確認: {pendingCount} / 確認済み: {confirmedCount}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">スタッフ数</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{business.staff.length}</div>
            <p className="text-xs text-muted-foreground">稼働中</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">サービス数</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{business.services.length}</div>
            <p className="text-xs text-muted-foreground">提供中</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">予約ページ</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <Link
              href={`/book/${business.slug}`}
              target="_blank"
              className="text-sm text-primary hover:underline"
            >
              /book/{business.slug}
            </Link>
            <p className="text-xs text-muted-foreground">公開中</p>
          </CardContent>
        </Card>
      </div>

      {/* Today's Bookings */}
      <Card>
        <CardHeader>
          <CardTitle>本日の予約</CardTitle>
        </CardHeader>
        <CardContent>
          {todayBookings.length === 0 ? (
            <p className="text-muted-foreground text-center py-8">
              本日の予約はありません
            </p>
          ) : (
            <div className="space-y-4">
              {todayBookings.map((booking) => (
                <div
                  key={booking.id}
                  className="flex items-center justify-between p-4 border rounded-lg"
                >
                  <div className="flex items-center gap-4">
                    <div className="text-center">
                      <p className="text-lg font-bold">
                        {format(new Date(booking.startTime), "HH:mm")}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {format(new Date(booking.endTime), "HH:mm")}
                      </p>
                    </div>
                    <div>
                      <p className="font-medium">{booking.customerName}</p>
                      <p className="text-sm text-muted-foreground">
                        {booking.service?.name ?? "サービス未設定"} / {booking.staff?.name ?? "スタッフ未設定"}
                      </p>
                    </div>
                  </div>
                  <Badge variant={statusColors[booking.status]}>
                    {statusLabels[booking.status]}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
