import { useState } from "react";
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
  const [value, setValue] = useState(currentAyah?.toString() ?? "1");

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const num = parseInt(value, 10);
    if (num >= 1 && num <= totalAyahs) {
      onJump(num);
      onClose();
    }
  };

  const handleSlider = (e: React.ChangeEvent<HTMLInputElement>) => {
    setValue(e.target.value);
  };

  const numValue = parseInt(value, 10);
  const isValid = !isNaN(numValue) && numValue >= 1 && numValue <= totalAyahs;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/40"
        onClick={onClose}
      />

      {/* Sheet */}
      <div className="relative w-full max-w-lg bg-elevated rounded-t-2xl p-5 animate-slide-up safe-bottom">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-semibold text-surface-800">
            Lompat ke Ayat
          </h3>
          <button
            onClick={onClose}
            aria-label="Tutup"
            className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-surface-100 transition-colors"
          >
            <X className="w-4 h-4 text-surface-500" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Number input */}
          <div className="flex items-center gap-3">
            <input
              type="number"
              inputMode="numeric"
              min={1}
              max={totalAyahs}
              value={value}
              onChange={(e) => setValue(e.target.value)}
              className="flex-1 px-4 py-2.5 text-center text-lg font-bold bg-surface-100 border border-surface-200 rounded-xl text-surface-800 focus:outline-none focus:ring-2 focus:ring-primary-300"
              autoFocus
            />
            <span className="text-sm text-surface-500 whitespace-nowrap tabular-nums">
              / {totalAyahs}
            </span>
          </div>

          {/* Slider */}
          <input
            type="range"
            min={1}
            max={totalAyahs}
            value={isValid ? numValue : 1}
            onChange={handleSlider}
            className="w-full accent-primary-600"
          />

          {/* Submit */}
          <button
            type="submit"
            disabled={!isValid}
            className="w-full py-2.5 rounded-xl bg-primary-600 text-white text-sm font-semibold hover:bg-primary-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Lompat ke Ayat {isValid ? numValue : "—"}
          </button>
        </form>
      </div>
    </div>
  );
}
