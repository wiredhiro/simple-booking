import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { BusinessForm } from "./business-form";

export default async function SettingsPage() {
  const session = await auth();

  const business = await prisma.business.findUnique({
    where: { ownerId: session!.user.id },
  });

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold">設定</h1>
        <p className="text-muted-foreground">
          店舗情報の設定
        </p>
      </div>

      <div className="max-w-2xl">
        <Card>
          <CardHeader>
            <CardTitle>店舗情報</CardTitle>
            <CardDescription>
              お店の基本情報を設定してください
            </CardDescription>
          </CardHeader>
          <CardContent>
            <BusinessForm business={business} userId={session!.user.id} />
          </CardContent>
        </Card>

        {business && (
          <Card className="mt-6">
            <CardHeader>
              <CardTitle>予約ページURL</CardTitle>
              <CardDescription>
                お客様に共有するURLです
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="bg-gray-50 p-4 rounded-lg">
                <code className="text-sm">
                  {typeof window !== "undefined"
                    ? `${window.location.origin}/book/${business.slug}`
                    : `/book/${business.slug}`}
                </code>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
