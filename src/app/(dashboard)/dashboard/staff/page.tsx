import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Plus, Mail, Phone } from "lucide-react";
import { StaffDialog } from "./staff-dialog";
import { DeleteStaffButton } from "./delete-staff-button";
import { getDayOfWeekLabel } from "@/lib/utils";

export default async function StaffPage() {
  const session = await auth();

  const business = await prisma.business.findUnique({
    where: { ownerId: session!.user.id },
    include: {
      staff: {
        include: {
          schedules: {
            orderBy: { dayOfWeek: "asc" },
          },
        },
        orderBy: { createdAt: "desc" },
      },
    },
  });

  if (!business) {
    redirect("/dashboard/settings");
  }

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold">スタッフ管理</h1>
          <p className="text-muted-foreground">
            スタッフの追加・編集・スケジュール設定
          </p>
        </div>
        <StaffDialog businessId={business.id}>
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            スタッフを追加
          </Button>
        </StaffDialog>
      </div>

      {business.staff.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground mb-4">
              スタッフがまだ登録されていません
            </p>
            <StaffDialog businessId={business.id}>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                最初のスタッフを追加
              </Button>
            </StaffDialog>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {business.staff.map((staff) => (
            <Card key={staff.id}>
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <Avatar className="h-12 w-12">
                      <AvatarFallback className="text-lg">
                        {staff.name.charAt(0)}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <CardTitle className="text-lg">{staff.name}</CardTitle>
                      <Badge variant={staff.isActive ? "success" : "secondary"}>
                        {staff.isActive ? "稼働中" : "非稼働"}
                      </Badge>
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                {staff.email && (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Mail className="h-4 w-4" />
                    {staff.email}
                  </div>
                )}
                {staff.phone && (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Phone className="h-4 w-4" />
                    {staff.phone}
                  </div>
                )}

                {staff.schedules.length > 0 && (
                  <div className="pt-2 border-t">
                    <p className="text-sm font-medium mb-2">勤務時間</p>
                    <div className="space-y-1">
                      {staff.schedules
                        .filter((s) => s.isActive)
                        .map((schedule) => (
                          <div
                            key={schedule.id}
                            className="text-sm text-muted-foreground flex justify-between"
                          >
                            <span>{getDayOfWeekLabel(schedule.dayOfWeek)}</span>
                            <span>
                              {schedule.startTime} - {schedule.endTime}
                            </span>
                          </div>
                        ))}
                    </div>
                  </div>
                )}

                <div className="flex gap-2 pt-2">
                  <StaffDialog businessId={business.id} staff={staff}>
                    <Button variant="outline" size="sm" className="flex-1">
                      編集
                    </Button>
                  </StaffDialog>
                  <DeleteStaffButton staffId={staff.id} staffName={staff.name} />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
