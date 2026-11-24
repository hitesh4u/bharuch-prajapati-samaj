import { CalendarDays } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const ALL_YEARS = "all";
export const ALL_MONTHS = "all";
const timeZone = "Asia/Kolkata";
const monthKeyFormat = new Intl.DateTimeFormat("en-IN", { year: "numeric", month: "2-digit", timeZone });
const dateFormat = new Intl.DateTimeFormat("gu-IN", { dateStyle: "medium", timeZone });
const monthFormat = new Intl.DateTimeFormat("gu-IN", { month: "long", timeZone: "UTC" });
const months = Array.from({ length: 12 }, (_, index) => ({
  value: String(index + 1).padStart(2, "0"),
  label: monthFormat.format(new Date(Date.UTC(2000, index, 1))),
}));

function registrationMonth(date: Date) {
  if (Number.isNaN(date.getTime())) return null;
  const parts = monthKeyFormat.formatToParts(date);
  return `${parts.find(({ type }) => type === "year")!.value.padStart(4, "0")}-${parts.find(({ type }) => type === "month")!.value}`;
}

export function currentRegistrationYear() {
  return registrationMonth(new Date())!.slice(0, 4);
}

export function formatRegistrationDate(value: string | null) {
  const date = value ? new Date(value) : null;
  return date && !Number.isNaN(date.getTime()) ? dateFormat.format(date) : "તારીખ ઉપલબ્ધ નથી";
}

export function groupRegistrations<T extends { createdAt: string | null }>(records: T[]) {
  const byMonth = new Map<string, T[]>();
  const undated: T[] = [];
  for (const record of records) {
    const month = record.createdAt && registrationMonth(new Date(record.createdAt));
    if (!month) {
      undated.push(record);
      continue;
    }
    const group = byMonth.get(month);
    if (group) group.push(record);
    else byMonth.set(month, [record]);
  }
  return {
    periods: [...byMonth.entries()].sort(([a], [b]) => b.localeCompare(a)).map(([key, records]) => {
      const [year, month] = key.split("-");
      return { key, year, month, records, label: `${months[Number(month) - 1].label} ${year}` };
    }),
    undated,
  };
}

interface RegistrationCalendarProps {
  years: string[];
  year: string;
  month: string;
  yearCounts: ReadonlyMap<string, number>;
  monthCounts: ReadonlyMap<string, number>;
  onYearChange: (year: string) => void;
  onMonthChange: (month: string) => void;
}

export function RegistrationCalendar({
  years, year, month, yearCounts, monthCounts, onYearChange, onMonthChange,
}: RegistrationCalendarProps) {
  return (
    <Card>
      <CardHeader className="pb-4">
        <CardTitle className="flex items-center gap-2 text-lg">
          <CalendarDays className="h-5 w-5 text-primary" aria-hidden="true" />
          નોંધણી કેલેન્ડર
        </CardTitle>
        <p className="text-sm text-muted-foreground">નોંધણીઓ જોવા માટે વર્ષ અને મહિનો પસંદ કરો.</p>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="નોંધણીનું વર્ષ">
          <Button type="button" variant={year === ALL_YEARS ? "default" : "outline"} size="sm"
            aria-pressed={year === ALL_YEARS} onClick={() => onYearChange(ALL_YEARS)}>
            બધા વર્ષ
          </Button>
          {years.map((option) => (
            <Button key={option} type="button" variant={year === option ? "default" : "outline"} size="sm"
              aria-pressed={year === option} onClick={() => onYearChange(option)}>
              {option}
              <Badge variant="secondary" className="ml-2 border-0 px-1.5 tabular-nums">{yearCounts.get(option) ?? 0}</Badge>
            </Button>
          ))}
        </div>
        {year !== ALL_YEARS && (
          <div className="space-y-2 border-t pt-4" role="group" aria-label="નોંધણીનો મહિનો">
            <Button type="button" variant={month === ALL_MONTHS ? "default" : "outline"} size="sm"
              aria-pressed={month === ALL_MONTHS} onClick={() => onMonthChange(ALL_MONTHS)}>
              બધા મહિના
            </Button>
            <div className="grid grid-cols-3 gap-2 md:grid-cols-4 xl:grid-cols-6">
              {months.map(({ value, label }) => (
                <Button key={value} type="button" variant={month === value ? "default" : "outline"}
                  className="h-auto min-w-0 flex-col gap-1 whitespace-normal px-1 py-2"
                  aria-pressed={month === value} onClick={() => onMonthChange(value)}>
                  <span>{label}</span>
                  <Badge variant="secondary" className="border-0 px-1.5 tabular-nums">{monthCounts.get(value) ?? 0}</Badge>
                </Button>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
