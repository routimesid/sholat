import { useEffect, useState } from "react";
import { X } from "lucide-react";

interface JumpToAyahModalProps {
  totalAyahs: number;
  currentAyah?: number;
  isOpen: boolean;
  onClose: () => void;
  onJump: (ayahNumber: number) => void;
}

export function JumpToAyahModal({
  totalAyahs,
  currentAyah,
  isOpen,
  onClose,
  onJump,
}: JumpToAyahModalProps) {
  if (!isOpen) return null;

  return (
    <JumpToAyahDialog
      key={`${totalAyahs}-${currentAyah ?? 1}`}
      totalAyahs={totalAyahs}
      initialAyah={currentAyah ?? 1}
      onClose={onClose}
      onJump={onJump}
    />
  );
}

function JumpToAyahDialog({
  totalAyahs,
  initialAyah,
  onClose,
  onJump,
}: {
  totalAyahs: number;
  initialAyah: number;
  onClose: () => void;
  onJump: (ayahNumber: number) => void;
}) {
  const clampedInitial = Math.min(Math.max(1, initialAyah), Math.max(1, totalAyahs));
  const [value, setValue] = useState(String(clampedInitial));

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const num = parseInt(value, 10);
    if (num >= 1 && num <= totalAyahs) {
      onJump(num);
      onClose();
    }
  };

  const numValue = parseInt(value, 10);
  const isValid = !isNaN(numValue) && numValue >= 1 && numValue <= totalAyahs;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="jump-ayah-title"
      className="fixed inset-0 z-(--z-modal) flex items-end justify-center"
    >
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />

      <div className="relative w-full max-w-lg bg-elevated rounded-t-2xl p-5 animate-slide-up border-t border-surface-200 pb-8">
        <div className="flex items-center justify-between mb-4">
          <h2
            id="jump-ayah-title"
            className="text-base font-semibold text-surface-900"
          >
            Lompat ke Ayat
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup dialog"
            className="w-10 h-10 rounded-xl flex items-center justify-center hover:bg-surface-100 transition-colors"
          >
            <X className="w-4 h-4 text-surface-600" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex items-center gap-3">
            <input
              type="number"
              inputMode="numeric"
              min={1}
              max={totalAyahs}
              value={value}
              onChange={(e) => setValue(e.target.value)}
              aria-label="Nomor ayat tujuan"
              className="flex-1 px-4 py-2.5 text-center text-lg font-bold bg-surface-100 border border-surface-200 rounded-xl text-surface-900 focus:outline-none focus:ring-2 focus:ring-primary-500/40 tabular-nums"
              autoFocus
            />
            <span className="text-sm text-surface-500 whitespace-nowrap tabular-nums">
              / {totalAyahs}
            </span>
          </div>

          <input
            type="range"
            min={1}
            max={totalAyahs}
            value={isValid ? numValue : 1}
            onChange={(e) => setValue(e.target.value)}
            aria-label="Pilih nomor ayat"
            className="w-full accent-primary-600"
          />

          <button
            type="submit"
            disabled={!isValid}
            className="w-full py-3 rounded-xl bg-primary-600 text-white text-sm font-semibold hover:bg-primary-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Lompat ke Ayat {isValid ? numValue : "—"}
          </button>
        </form>
      </div>
    </div>
  );
}
