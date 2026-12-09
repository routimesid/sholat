import { AppBar } from "@/components/layout/AppBar";
import { ArabicText } from "@/components/ui/ArabicText";
import { useSettingsStore } from "@/stores/settings.store";
import wudhuData from "@/data/wudhu.json";

export default function WudhuPage() {
  const showLatin = useSettingsStore((s) => s.showLatin);
  const showTranslation = useSettingsStore((s) => s.showTranslation);

  return (
    <div className="animate-fade-in">
      <AppBar
        variant="detail"
        title="Panduan Wudhu"
        subtitle="Tata cara bersuci sebelum sholat"
        showBack
      />

      <div className="px-4 py-4 space-y-3">
        {wudhuData.wudhu.map((step) => (
          <div key={step.order} className="card p-4">
            <div className="flex items-start gap-3">
              <div className="w-7 h-7 rounded-full bg-sky-500/15 text-sky-600 flex items-center justify-center flex-shrink-0 text-xs font-bold">
                {step.order}
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="text-sm font-semibold text-surface-900">
                  {step.name}
                </h4>
                <p className="text-xs text-surface-500 mt-0.5 leading-relaxed">
                  {step.description}
                </p>

                {step.doa && (
                  <div className="mt-3 bg-sky-500/10 rounded-xl p-4 space-y-2">
                    <ArabicText text={step.doa.arabic} className="py-1" />

                    {showLatin && (
                      <p className="text-xs text-surface-500 italic leading-relaxed">
                        {step.doa.latin}
                      </p>
                    )}

                    {showTranslation && (
                      <p className="text-xs text-surface-600 leading-relaxed border-t border-surface-200 pt-2">
                        {step.doa.translation}
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
