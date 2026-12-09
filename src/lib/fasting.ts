import {
  getHijriDateLocal,
  getForbiddenFastingInfo,
  HIJRI_MONTHS_ID,
} from "@/lib/hijri";

export interface FastDay {
  date: Date;
  hijriLabel: string;
  label: string;
  type: "senin-kamis" | "ayyamul-bidh" | "khusus" | "haram";
  description?: string;
}

function getDaysInMonth(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate();
}

export function computeFastDays(year: number, month: number): FastDay[] {
  const days: FastDay[] = [];
  const daysInMonth = getDaysInMonth(year, month);

  for (let d = 1; d <= daysInMonth; d++) {
    const date = new Date(year, month, d);
    const dayOfWeek = date.getDay();
    const hijri = getHijriDateLocal(date);
    const hijriMonthName = HIJRI_MONTHS_ID[hijri.month - 1] ?? "";
    const hijriLabel = `${hijri.day} ${hijriMonthName} ${hijri.year} H`;

    // 1. Always exclude forbidden fasting days (1 Syawal, 10–13 Dzulhijjah)
    const forbidden = getForbiddenFastingInfo(hijri);
    if (forbidden.forbidden) {
      days.push({
        date,
        hijriLabel,
        label: "Hari Haram Berpuasa",
        type: "haram",
        description: forbidden.reason,
      });
      continue;
    }

    // 2. During Ramadhan (month 9), fasting is wajib — do not list as "Puasa Sunnah"
    if (hijri.month === 9) {
      continue;
    }

    const labels: string[] = [];
    const descriptions: string[] = [];
    let type: FastDay["type"] = "senin-kamis";

    if (dayOfWeek === 1) {
      labels.push("Puasa Senin");
      descriptions.push("Sunnah puasa hari Senin");
    } else if (dayOfWeek === 4) {
      labels.push("Puasa Kamis");
      descriptions.push("Sunnah puasa hari Kamis");
    }

    // Ayyamul Bidh (13, 14, 15 Hijriah — 13 Dzulhijjah already excluded above as Hari Tasyrik!)
    if (hijri.day === 13 || hijri.day === 14 || hijri.day === 15) {
      labels.push("Ayyamul Bidh");
      descriptions.push(
        `Puasa pertengahan bulan (${hijri.day} ${hijriMonthName})`
      );
      type = "ayyamul-bidh";
    }

    // Puasa Arafah (9 Dzulhijjah)
    if (hijri.month === 12 && hijri.day === 9) {
      labels.push("Puasa Arafah");
      descriptions.push(
        "9 Dzulhijjah — menghapus dosa setahun lalu & yang akan datang"
      );
      type = "khusus";
    }

    // Puasa Tasu'a & Asyura (9 & 10 Muharram)
    if (hijri.month === 1 && (hijri.day === 9 || hijri.day === 10)) {
      const label = hijri.day === 9 ? "Puasa Tasu'a" : "Puasa Asyura";
      labels.push(label);
      descriptions.push(
        hijri.day === 10
          ? "10 Muharram — menghapus dosa setahun yang lalu (HR. Muslim)"
          : "9 Muharram — disunnahkan mengiringi puasa Asyura"
      );
      type = "khusus";
    }

    if (labels.length > 0) {
      days.push({
        date,
        hijriLabel,
        label: labels.join(" + "),
        type,
        description: descriptions.join(" · "),
      });
    }
  }

  return days.sort((a, b) => a.date.getTime() - b.date.getTime());
}
