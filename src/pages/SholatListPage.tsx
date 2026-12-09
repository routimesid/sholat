import { useNavigate } from "react-router-dom";
import {
  Sunrise,
  Sun,
  CloudSun,
  Sunset,
  Moon,
  MoonStar,
  SunMedium,
  ListChecks,
  Star,
  Compass,
  Droplets,
  Landmark,
} from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { AppBar } from "@/components/layout/AppBar";
import { SHOLAT_META } from "@/data/sholat";

const ICON_MAP: Record<string, React.ElementType> = {
  sunrise: Sunrise,
  sun: Sun,
  "cloud-sun": CloudSun,
  sunset: Sunset,
  moon: Moon,
  "moon-star": MoonStar,
  "sun-medium": SunMedium,
  "list-checks": ListChecks,
  star: Star,
  compass: Compass,
  landmark: Landmark,
};

export default function SholatListPage() {
  const navigate = useNavigate();
  const wajib = SHOLAT_META.filter((g) => g.type === "wajib");
  const sunnah = SHOLAT_META.filter((g) => g.type === "sunnah");

  return (
    <div className="animate-fade-in">
      <AppBar
        variant="tab"
        title="Panduan Sholat"
        subtitle="Tata cara sholat lengkap"
      />

      <div className="px-4 py-4 space-y-5">
        {/* Wudhu shortcut */}
        <Card
          interactive
          onClick={() => navigate("/wudhu")}
          className="bg-sky-500/10 border border-sky-500/20"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-sky-500/15 flex items-center justify-center shrink-0">
              <Droplets className="w-5 h-5 text-sky-700 dark:text-sky-400" />
            </div>
            <div>
              <p className="text-sm font-semibold text-surface-900">
                Panduan Wudhu
              </p>
              <p className="text-xs text-surface-600">
                Tata cara bersuci sebelum sholat
              </p>
            </div>
          </div>
        </Card>

        {/* Sholat Wajib */}
        <section>
          <h2 className="text-sm font-semibold text-surface-700 mb-3 px-1">
            Sholat Wajib
          </h2>
          <div className="space-y-2">
            {wajib.map((guide) => {
              const Icon = ICON_MAP[guide.icon] ?? Sun;
              return (
                <Card
                  key={guide.id}
                  interactive
                  onClick={() => navigate(`/sholat/${guide.id}`)}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-primary-600/15 flex items-center justify-center shrink-0">
                      <Icon className="w-5 h-5 text-[var(--color-primary-on-surface)]" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="text-sm font-semibold text-surface-900">
                          {guide.name}
                        </p>
                        <Badge variant="primary">
                          {guide.rakaatLabel ?? `${guide.rakaat} rakaat`}
                        </Badge>
                      </div>
                      <p className="text-xs text-surface-500 line-clamp-1 mt-0.5">
                        {guide.description}
                      </p>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        </section>

        {/* Sholat Sunnah & Khusus */}
        <section>
          <h2 className="text-sm font-semibold text-surface-700 mb-3 px-1">
            Sholat Sunnah &amp; Fardhu Kifayah
          </h2>
          <div className="space-y-2">
            {sunnah.map((guide) => {
              const Icon = ICON_MAP[guide.icon] ?? Star;
              return (
                <Card
                  key={guide.id}
                  interactive
                  onClick={() => navigate(`/sholat/${guide.id}`)}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-accent-500/15 flex items-center justify-center shrink-0">
                      <Icon className="w-5 h-5 text-[var(--color-accent-on-surface)]" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="text-sm font-semibold text-surface-900">
                          {guide.name}
                        </p>
                        <Badge variant="accent">
                          {guide.rakaatLabel ?? `${guide.rakaat} rakaat`}
                        </Badge>
                      </div>
                      <p className="text-xs text-surface-500 line-clamp-1 mt-0.5">
                        {guide.description}
                      </p>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
