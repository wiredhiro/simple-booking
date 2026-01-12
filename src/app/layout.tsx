import type { Metadata } from "next";
import { Inter, Zen_Maru_Gothic } from "next/font/google";
import { Providers } from "@/components/providers";
import { DemoBanner } from "@/components/demo-banner";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

const zenMaruGothic = Zen_Maru_Gothic({
  weight: ["400", "500", "700"],
  subsets: ["latin"],
  variable: "--font-zen-maru",
});

export const metadata: Metadata = {
  title: "Salon Booking - 美容室・サロン予約管理システム",
  description: "美容室・サロン専用のシンプルで使いやすい予約管理システム",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja">
      <body className={`${inter.className} ${zenMaruGothic.variable}`}>
        <DemoBanner />
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
