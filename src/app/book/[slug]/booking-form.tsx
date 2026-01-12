"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { format, addDays, isSameDay, startOfDay } from "date-fns";
import { ja } from "date-fns/locale";
import { Calendar } from "@/components/ui/calendar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { formatPrice, formatDuration, generateTimeSlots } from "@/lib/utils";
import { Check, ChevronLeft, ChevronRight, Info } from "lucide-react";

const isDemoMode = process.env.NEXT_PUBLIC_DEMO_MODE === "true";

interface Schedule {
  id: string;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  isActive: boolean;
}

interface Staff {
  id: string;
  name: string;
  schedules: Schedule[];
}

interface Service {
  id: string;
  name: string;
  duration: number;
  price: number;
  description: string | null;
}

interface BookingFormProps {
  businessId: string;
  businessSlug: string;
  staff: Staff[];
  services: Service[];
}

type Step = "service" | "staff" | "datetime" | "info" | "confirm" | "complete" | "demo-complete";

export function BookingForm({
  businessId,
  businessSlug,
  staff,
  services,
}: BookingFormProps) {
  const router = useRouter();
  const [step, setStep] = useState<Step>("service");
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [selectedStaff, setSelectedStaff] = useState<Staff | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [availableSlots, setAvailableSlots] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // Customer info
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [note, setNote] = useState("");

  // Get available time slots
  useEffect(() => {
    if (!selectedDate || !selectedStaff || !selectedService) {
      setAvailableSlots([]);
      return;
    }

    const dayOfWeek = selectedDate.getDay();
    const schedule = selectedStaff.schedules.find(
      (s) => s.dayOfWeek === dayOfWeek && s.isActive
    );

    if (!schedule) {
      setAvailableSlots([]);
      return;
    }

    // Generate time slots
    const slots = generateTimeSlots(schedule.startTime, schedule.endTime, 30);

    // Filter out slots that would extend past end time
    const filteredSlots = slots.filter((slot) => {
      const [hour, minute] = slot.split(":").map(Number);
      const slotMinutes = hour * 60 + minute;
      const [endHour, endMinute] = schedule.endTime.split(":").map(Number);
      const endMinutes = endHour * 60 + endMinute;
      return slotMinutes + selectedService.duration <= endMinutes;
    });

    // Fetch existing bookings and filter out unavailable slots
    fetch(
      `/api/bookings/available?staffId=${selectedStaff.id}&date=${format(selectedDate, "yyyy-MM-dd")}&duration=${selectedService.duration}`
    )
      .then((res) => res.json())
      .then((data) => {
        const bookedTimes = new Set(data.bookedSlots || []);
        setAvailableSlots(filteredSlots.filter((slot) => !bookedTimes.has(slot)));
      })
      .catch(() => {
        setAvailableSlots(filteredSlots);
      });
  }, [selectedDate, selectedStaff, selectedService]);

  const handleSubmit = async () => {
    if (!selectedService || !selectedStaff || !selectedDate || !selectedTime) {
      return;
    }

    // デモモードの場合は実際にAPIを呼ばずにデモ完了画面へ
    if (isDemoMode) {
      setStep("demo-complete");
      return;
    }

    setIsLoading(true);

    try {
      const [hour, minute] = selectedTime.split(":").map(Number);
      const startTime = new Date(selectedDate);
      startTime.setHours(hour, minute, 0, 0);

      const endTime = new Date(startTime);
      endTime.setMinutes(endTime.getMinutes() + selectedService.duration);

      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          businessId,
          staffId: selectedStaff.id,
          serviceId: selectedService.id,
          startTime: startTime.toISOString(),
          endTime: endTime.toISOString(),
          customerName,
          customerEmail,
          customerPhone,
          note,
        }),
      });

      if (res.ok) {
        setStep("complete");
      }
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const canProceed = () => {
    switch (step) {
      case "service":
        return !!selectedService;
      case "staff":
        return !!selectedStaff;
      case "datetime":
        return !!selectedDate && !!selectedTime;
      case "info":
        return !!customerName && !!customerEmail;
      default:
        return true;
    }
  };

  const nextStep = () => {
    const steps: Step[] = ["service", "staff", "datetime", "info", "confirm"];
    const currentIndex = steps.indexOf(step);
    if (currentIndex < steps.length - 1) {
      setStep(steps[currentIndex + 1]);
    }
  };

  const prevStep = () => {
    const steps: Step[] = ["service", "staff", "datetime", "info", "confirm"];
    const currentIndex = steps.indexOf(step);
    if (currentIndex > 0) {
      setStep(steps[currentIndex - 1]);
    }
  };

  const isStaffAvailable = (staffMember: Staff, date: Date) => {
    const dayOfWeek = date.getDay();
    return staffMember.schedules.some(
      (s) => s.dayOfWeek === dayOfWeek && s.isActive
    );
  };

  const resetForm = () => {
    setStep("service");
    setSelectedService(null);
    setSelectedStaff(null);
    setSelectedDate(undefined);
    setSelectedTime(null);
    setCustomerName("");
    setCustomerEmail("");
    setCustomerPhone("");
    setNote("");
  };

  if (step === "demo-complete") {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <div className="mx-auto w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center mb-4">
            <Info className="h-8 w-8 text-amber-600" />
          </div>
          <h2 className="text-xl font-bold mb-2">デモモードでの予約体験</h2>
          <p className="text-muted-foreground mb-6">
            これはデモモードです。実際の予約は作成されていません。
          </p>
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 text-left max-w-sm mx-auto mb-4">
            <p className="text-sm text-amber-800 font-medium mb-2">
              本番環境では以下の内容で予約が作成されます：
            </p>
            <p className="text-sm text-amber-700">
              <span className="text-amber-600">日時：</span>
              <br />
              {selectedDate && format(selectedDate, "yyyy年M月d日 (EEEE)", { locale: ja })}{" "}
              {selectedTime}〜
            </p>
            <p className="text-sm mt-2 text-amber-700">
              <span className="text-amber-600">サービス：</span>
              <br />
              {selectedService?.name}
            </p>
            <p className="text-sm mt-2 text-amber-700">
              <span className="text-amber-600">担当：</span>
              <br />
              {selectedStaff?.name}
            </p>
          </div>
          <Button
            className="mt-2"
            onClick={resetForm}
          >
            最初からやり直す
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (step === "complete") {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
            <Check className="h-8 w-8 text-green-600" />
          </div>
          <h2 className="text-xl font-bold mb-2">予約が完了しました</h2>
          <p className="text-muted-foreground mb-6">
            確認メールを {customerEmail} にお送りしました
          </p>
          <div className="bg-gray-50 rounded-lg p-4 text-left max-w-sm mx-auto">
            <p className="text-sm">
              <span className="text-muted-foreground">日時：</span>
              <br />
              {selectedDate && format(selectedDate, "yyyy年M月d日 (EEEE)", { locale: ja })}{" "}
              {selectedTime}〜
            </p>
            <p className="text-sm mt-2">
              <span className="text-muted-foreground">サービス：</span>
              <br />
              {selectedService?.name}
            </p>
            <p className="text-sm mt-2">
              <span className="text-muted-foreground">担当：</span>
              <br />
              {selectedStaff?.name}
            </p>
          </div>
          <Button
            className="mt-6"
            onClick={() => window.location.href = `/book/${businessSlug}`}
          >
            閉じる
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Progress */}
      <div className="flex items-center justify-between text-sm">
        {["サービス", "スタッフ", "日時", "情報", "確認"].map((label, i) => {
          const steps: Step[] = ["service", "staff", "datetime", "info", "confirm"];
          const isActive = steps.indexOf(step) >= i;
          return (
            <div
              key={label}
              className={`flex items-center ${i > 0 ? "flex-1" : ""}`}
            >
              {i > 0 && (
                <div
                  className={`flex-1 h-0.5 mx-2 ${isActive ? "bg-primary" : "bg-gray-200"}`}
                />
              )}
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium ${
                  isActive
                    ? "bg-primary text-white"
                    : "bg-gray-200 text-gray-500"
                }`}
              >
                {i + 1}
              </div>
            </div>
          );
        })}
      </div>

      {/* Step Content */}
      <Card>
        <CardHeader>
          <CardTitle>
            {step === "service" && "サービスを選択"}
            {step === "staff" && "スタッフを選択"}
            {step === "datetime" && "日時を選択"}
            {step === "info" && "お客様情報"}
            {step === "confirm" && "予約内容の確認"}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {step === "service" && (
            <div className="space-y-3">
              {services.map((service) => (
                <button
                  key={service.id}
                  onClick={() => setSelectedService(service)}
                  className={`w-full p-4 border rounded-lg text-left transition-colors ${
                    selectedService?.id === service.id
                      ? "border-primary bg-primary/5"
                      : "hover:border-gray-300"
                  }`}
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-medium">{service.name}</p>
                      {service.description && (
                        <p className="text-sm text-muted-foreground mt-1">
                          {service.description}
                        </p>
                      )}
                      <p className="text-sm text-muted-foreground mt-1">
                        {formatDuration(service.duration)}
                      </p>
                    </div>
                    <p className="font-medium">{formatPrice(service.price)}</p>
                  </div>
                </button>
              ))}
            </div>
          )}

          {step === "staff" && (
            <div className="space-y-3">
              {staff.map((staffMember) => (
                <button
                  key={staffMember.id}
                  onClick={() => setSelectedStaff(staffMember)}
                  className={`w-full p-4 border rounded-lg text-left transition-colors ${
                    selectedStaff?.id === staffMember.id
                      ? "border-primary bg-primary/5"
                      : "hover:border-gray-300"
                  }`}
                >
                  <p className="font-medium">{staffMember.name}</p>
                </button>
              ))}
            </div>
          )}

          {step === "datetime" && (
            <div className="space-y-6">
              <div>
                <Calendar
                  mode="single"
                  selected={selectedDate}
                  onSelect={(date) => {
                    setSelectedDate(date);
                    setSelectedTime(null);
                  }}
                  disabled={(date) => {
                    const today = startOfDay(new Date());
                    const maxDate = addDays(today, 60);
                    if (date < today || date > maxDate) return true;
                    if (!selectedStaff) return true;
                    return !isStaffAvailable(selectedStaff, date);
                  }}
                  locale={ja}
                  className="rounded-md border mx-auto"
                />
              </div>

              {selectedDate && (
                <div>
                  <p className="text-sm font-medium mb-3">
                    {format(selectedDate, "M月d日 (EEEE)", { locale: ja })} の空き時間
                  </p>
                  {availableSlots.length === 0 ? (
                    <p className="text-sm text-muted-foreground">
                      この日は空きがありません
                    </p>
                  ) : (
                    <div className="grid grid-cols-4 gap-2">
                      {availableSlots.map((slot) => (
                        <button
                          key={slot}
                          onClick={() => setSelectedTime(slot)}
                          className={`py-2 px-3 text-sm border rounded-md transition-colors ${
                            selectedTime === slot
                              ? "border-primary bg-primary text-white"
                              : "hover:border-gray-300"
                          }`}
                        >
                          {slot}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {step === "info" && (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">お名前 *</Label>
                <Input
                  id="name"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">メールアドレス *</Label>
                <Input
                  id="email"
                  type="email"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">電話番号</Label>
                <Input
                  id="phone"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="note">備考</Label>
                <Input
                  id="note"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="ご要望があればご記入ください"
                />
              </div>
            </div>
          )}

          {step === "confirm" && (
            <div className="space-y-4">
              <div className="bg-gray-50 rounded-lg p-4 space-y-3">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">サービス</span>
                  <span className="font-medium">{selectedService?.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">担当</span>
                  <span className="font-medium">{selectedStaff?.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">日時</span>
                  <span className="font-medium">
                    {selectedDate &&
                      format(selectedDate, "yyyy年M月d日 (EEEE)", { locale: ja })}{" "}
                    {selectedTime}〜
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">所要時間</span>
                  <span className="font-medium">
                    {selectedService && formatDuration(selectedService.duration)}
                  </span>
                </div>
                <div className="flex justify-between border-t pt-3">
                  <span className="text-muted-foreground">料金</span>
                  <span className="font-bold text-lg">
                    {selectedService && formatPrice(selectedService.price)}
                  </span>
                </div>
              </div>
              <div className="bg-gray-50 rounded-lg p-4 space-y-2">
                <p className="font-medium">お客様情報</p>
                <p className="text-sm">{customerName}</p>
                <p className="text-sm text-muted-foreground">{customerEmail}</p>
                {customerPhone && (
                  <p className="text-sm text-muted-foreground">{customerPhone}</p>
                )}
                {note && <p className="text-sm text-muted-foreground">{note}</p>}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Navigation */}
      <div className="flex justify-between">
        <Button
          variant="outline"
          onClick={prevStep}
          disabled={step === "service"}
        >
          <ChevronLeft className="h-4 w-4 mr-1" />
          戻る
        </Button>
        {step === "confirm" ? (
          <Button onClick={handleSubmit} disabled={isLoading}>
            {isLoading ? "予約中..." : "予約を確定する"}
          </Button>
        ) : (
          <Button onClick={nextStep} disabled={!canProceed()}>
            次へ
            <ChevronRight className="h-4 w-4 ml-1" />
          </Button>
        )}
      </div>
    </div>
  );
}
