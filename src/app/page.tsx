import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Scissors, ArrowRight } from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="container mx-auto px-4 py-6">
        <nav className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Scissors className="h-6 w-6 text-[#2463eb]" />
            <span className="text-lg font-medium">Salon Booking</span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/login">
              <Button variant="ghost" className="text-gray-600 hover:text-gray-950 hover:bg-gray-200">
                ログイン
              </Button>
            </Link>
            <Link href="/register">
              <Button className="bg-[#2463eb] text-white hover:bg-[#1d4ed8]">
                無料で始める
              </Button>
            </Link>
          </div>
        </nav>
      </header>

      {/* Hero Section */}
      <main className="container mx-auto px-4">
        <div className="py-32 text-center max-w-3xl mx-auto">
          <h1 className="text-4xl sm:text-6xl font-bold tracking-tight text-[#2463eb] whitespace-nowrap">
            予約管理をシンプルに。
          </h1>
          <p className="mt-6 text-3xl font-bold text-[#3b82f6]">
            美容室・サロン専用
          </p>
          <p className="mt-4 text-lg text-gray-500">
            スタッフ指名、メニュー選択、スケジュール管理まで。
          </p>
          <div className="mt-12 flex items-center justify-center gap-4">
            <Link href="/register">
              <Button size="lg" className="bg-[#2463eb] text-white hover:bg-[#1d4ed8] text-lg px-8 h-12">
                無料で始める
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
          </div>
        </div>

        {/* Features */}
        <div className="py-24 border-t">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 max-w-4xl mx-auto">
            <div>
              <h3 className="text-lg font-semibold mb-3">スタッフ指名</h3>
              <p className="text-gray-500 leading-relaxed">
                お客様が好みのスタイリストを指名して予約。スタッフごとの空き状況を自動で管理。
              </p>
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-3">メニュー管理</h3>
              <p className="text-gray-500 leading-relaxed">
                カット、カラー、パーマなど自由に設定。料金・所要時間も細かく管理。
              </p>
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-3">カレンダー予約</h3>
              <p className="text-gray-500 leading-relaxed">
                直感的なUIでお客様も簡単に予約。スマホからでもストレスなく操作。
              </p>
            </div>
          </div>
        </div>

        {/* CTA */}
        <div className="py-24 border-t text-center">
          <p className="text-gray-500 mb-6">数分でサロンの予約ページを作成</p>
          <Link href="/register">
            <Button size="lg" className="bg-[#2463eb] text-white hover:bg-[#1d4ed8] text-lg px-8 h-12">
              今すぐ始める
            </Button>
          </Link>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t">
        <div className="container mx-auto px-4 py-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Scissors className="h-5 w-5 text-[#2463eb]" />
              <span className="text-sm font-medium">Salon Booking</span>
            </div>
            <p className="text-sm text-gray-400">
              © 2024 Salon Booking
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
