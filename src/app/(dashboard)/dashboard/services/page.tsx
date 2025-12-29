import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Plus, Clock, JapaneseYen } from "lucide-react";
import { ServiceDialog } from "./service-dialog";
import { DeleteServiceButton } from "./delete-service-button";
import { formatPrice, formatDuration } from "@/lib/utils";

export default async function ServicesPage() {
  const session = await auth();

  const business = await prisma.business.findUnique({
    where: { ownerId: session!.user.id },
    include: {
      services: {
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
          <h1 className="text-2xl font-bold">サービス管理</h1>
          <p className="text-muted-foreground">
            提供するサービス・メニューの追加・編集
          </p>
        </div>
        <ServiceDialog businessId={business.id}>
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            サービスを追加
          </Button>
        </ServiceDialog>
      </div>

      {business.services.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground mb-4">
              サービスがまだ登録されていません
            </p>
            <ServiceDialog businessId={business.id}>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                最初のサービスを追加
              </Button>
            </ServiceDialog>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {business.services.map((service) => (
            <Card key={service.id}>
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-lg">{service.name}</CardTitle>
                    <Badge
                      variant={service.isActive ? "success" : "secondary"}
                      className="mt-1"
                    >
                      {service.isActive ? "提供中" : "停止中"}
                    </Badge>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                {service.description && (
                  <p className="text-sm text-muted-foreground">
                    {service.description}
                  </p>
                )}
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-1 text-sm">
                    <Clock className="h-4 w-4 text-muted-foreground" />
                    {formatDuration(service.duration)}
                  </div>
                  <div className="flex items-center gap-1 text-sm font-medium">
                    <JapaneseYen className="h-4 w-4 text-muted-foreground" />
                    {formatPrice(service.price)}
                  </div>
                </div>

                <div className="flex gap-2 pt-2">
                  <ServiceDialog businessId={business.id} service={service}>
                    <Button variant="outline" size="sm" className="flex-1">
                      編集
                    </Button>
                  </ServiceDialog>
                  <DeleteServiceButton
                    serviceId={service.id}
                    serviceName={service.name}
                  />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
