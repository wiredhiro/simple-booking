"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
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
import { getDayOfWeekLabel } from "@/lib/utils";

interface Schedule {
  id?: string;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  isActive: boolean;
}

interface Staff {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  isActive: boolean;
  schedules: Schedule[];
}

interface StaffDialogProps {
  businessId: string;
  staff?: Staff;
  children: React.ReactNode;
}

const defaultSchedule: Schedule[] = [
  { dayOfWeek: 1, startTime: "09:00", endTime: "18:00", isActive: true },
  { dayOfWeek: 2, startTime: "09:00", endTime: "18:00", isActive: true },
  { dayOfWeek: 3, startTime: "09:00", endTime: "18:00", isActive: true },
  { dayOfWeek: 4, startTime: "09:00", endTime: "18:00", isActive: true },
  { dayOfWeek: 5, startTime: "09:00", endTime: "18:00", isActive: true },
  { dayOfWeek: 6, startTime: "09:00", endTime: "17:00", isActive: true },
  { dayOfWeek: 0, startTime: "10:00", endTime: "16:00", isActive: false },
];

export function StaffDialog({ businessId, staff, children }: StaffDialogProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [name, setName] = useState(staff?.name || "");
  const [email, setEmail] = useState(staff?.email || "");
  const [phone, setPhone] = useState(staff?.phone || "");
  const [isActive, setIsActive] = useState(staff?.isActive ?? true);
  const [schedules, setSchedules] = useState<Schedule[]>(
    staff?.schedules.length ? staff.schedules : defaultSchedule
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const url = staff
        ? `/api/staff/${staff.id}`
        : "/api/staff";
      const method = staff ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          businessId,
          name,
          email: email || null,
          phone: phone || null,
          isActive,
          schedules,
        }),
      });

      if (res.ok) {
        setOpen(false);
        router.refresh();
      }
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const updateSchedule = (
    dayOfWeek: number,
    field: keyof Schedule,
    value: string | boolean
  ) => {
    setSchedules((prev) =>
      prev.map((s) =>
        s.dayOfWeek === dayOfWeek ? { ...s, [field]: value } : s
      )
    );
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {staff ? "スタッフを編集" : "スタッフを追加"}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="name">名前 *</Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="status">ステータス</Label>
              <Select
                value={isActive ? "active" : "inactive"}
                onValueChange={(v) => setIsActive(v === "active")}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">稼働中</SelectItem>
                  <SelectItem value="inactive">非稼働</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">メールアドレス</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone">電話番号</Label>
              <Input
                id="phone"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-4">
            <Label>勤務スケジュール</Label>
            <div className="space-y-2">
              {[1, 2, 3, 4, 5, 6, 0].map((day) => {
                const schedule = schedules.find((s) => s.dayOfWeek === day);
                return (
                  <div key={day} className="flex items-center gap-3">
                    <div className="w-8 text-sm font-medium">
                      {getDayOfWeekLabel(day)}
                    </div>
                    <input
                      type="checkbox"
                      checked={schedule?.isActive ?? false}
                      onChange={(e) =>
                        updateSchedule(day, "isActive", e.target.checked)
                      }
                      className="h-4 w-4"
                    />
                    <Input
                      type="time"
                      value={schedule?.startTime || "09:00"}
                      onChange={(e) =>
                        updateSchedule(day, "startTime", e.target.value)
                      }
                      className="w-32"
                      disabled={!schedule?.isActive}
                    />
                    <span>-</span>
                    <Input
                      type="time"
                      value={schedule?.endTime || "18:00"}
                      onChange={(e) =>
                        updateSchedule(day, "endTime", e.target.value)
                      }
                      className="w-32"
                      disabled={!schedule?.isActive}
                    />
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
            >
              キャンセル
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? "保存中..." : "保存"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
