import { useState } from "react";
import { Info } from "lucide-react";
import { AppBar } from "@/components/layout/AppBar";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { cn } from "@/lib/utils";
import type { ZakatType } from "@/types";

interface ZakatConfig {
  id: ZakatType;
  name: string;
  description: string;
  nisabLabel: string;
  nisabValue: number;
  percentage: number;
  unit: string;
  inputLabel: string;
}

const GOLD_PRICE_PER_GRAM = 1_300_000; // Approximate IDR

const ZAKAT_TYPES: ZakatConfig[] = [
  {
    id: "maal",
    name: "Zakat Maal",
    description: "Zakat atas harta kekayaan (tabungan, deposito, dll).",
    nisabLabel: "85 gram emas",
    nisabValue: 85 * GOLD_PRICE_PER_GRAM,
    percentage: 2.5,
    unit: "Rp",
    inputLabel: "Total harta (Rp)",
  },
  {
    id: "emas",
    name: "Zakat Emas",
    description: "Zakat atas kepemilikan emas yang telah mencapai nisab dan haul.",
    nisabLabel: "85 gram emas",
    nisabValue: 85,
    percentage: 2.5,
    unit: "gram",
    inputLabel: "Jumlah emas (gram)",
  },
  {
    id: "perak",
    name: "Zakat Perak",
    description: "Zakat atas kepemilikan perak yang telah mencapai nisab.",
    nisabLabel: "595 gram perak",
    nisabValue: 595,
    percentage: 2.5,
    unit: "gram",
    inputLabel: "Jumlah perak (gram)",
  },
  {
    id: "perdagangan",
    name: "Zakat Perdagangan",
    description: "Zakat atas harta dagangan yang telah berputar selama 1 tahun.",
    nisabLabel: "85 gram emas",
    nisabValue: 85 * GOLD_PRICE_PER_GRAM,
    percentage: 2.5,
    unit: "Rp",
    inputLabel: "Total modal + keuntungan - hutang (Rp)",
  },
  {
    id: "fitrah",
    name: "Zakat Fitrah",
    description:
      "Zakat wajib di bulan Ramadhan, setara 2.5 kg beras atau makanan pokok per jiwa.",
    nisabLabel: "Wajib untuk setiap Muslim",
    nisabValue: 0,
    percentage: 100,
    unit: "kg",
    inputLabel: "Jumlah jiwa × 2.5 kg",
  },
];

export default function ZakatPage() {
  const [selectedType, setSelectedType] = useState<ZakatConfig>(ZAKAT_TYPES[0]);
  const [inputValue, setInputValue] = useState("");

  const amount = parseFloat(inputValue) || 0;
  const isWajib =
    selectedType.id === "fitrah" || amount >= selectedType.nisabValue;
  const zakatAmount =
    selectedType.id === "fitrah"
      ? amount * 2.5
      : isWajib
        ? (amount * selectedType.percentage) / 100
        : 0;

  const formatCurrency = (val: number) =>
    val.toLocaleString("id-ID", {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    });

  return (
    <div className="animate-fade-in">
      <AppBar
        variant="detail"
        title="Kalkulator Zakat"
        subtitle="Hitung zakat Anda"
        showBack
      />

      <div className="px-4 py-4 space-y-4">
        {/* Type selector */}
        <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-1 -mx-4 px-4">
          {ZAKAT_TYPES.map((type) => (
            <button
              key={type.id}
              onClick={() => {
                setSelectedType(type);
                setInputValue("");
              }}
              className={cn(
                "flex-shrink-0 px-3 py-2 rounded-xl text-xs font-medium transition-all",
                selectedType.id === type.id
                  ? "bg-primary-700 text-white shadow-md"
                  : "bg-surface-50 text-surface-700 border border-surface-200 hover:bg-surface-100"
              )}
            >
              {type.name}
            </button>
          ))}
        </div>

        {/* Info card */}
        <Card className="!bg-blue-500/10 border border-blue-500/20">
          <div className="flex items-start gap-2">
            <Info className="w-4 h-4 text-blue-500 mt-0.5 flex-shrink-0" />
            <div>
              <p className="text-sm font-medium text-surface-900">
                {selectedType.name}
              </p>
              <p className="text-xs text-surface-600 mt-1">
                {selectedType.description}
              </p>
              <p className="text-xs text-surface-600 mt-1">
                <strong>Nisab:</strong> {selectedType.nisabLabel}
                {selectedType.unit === "Rp" &&
                  selectedType.nisabValue > 0 &&
                  ` (≈ Rp ${formatCurrency(selectedType.nisabValue)})`}
              </p>
            </div>
          </div>
        </Card>

        {/* Input */}
        <Card>
          <label className="block text-sm font-medium text-surface-700 mb-2">
            {selectedType.inputLabel}
          </label>
          <div className="relative">
            <input
              type="number"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="0"
              min="0"
              className="w-full px-4 py-3 text-lg font-semibold bg-surface-50 border border-surface-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-300 focus:border-primary-300 transition-all tabular-nums"
            />
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-surface-400">
              {selectedType.unit}
            </span>
          </div>
        </Card>

        {/* Results */}
        {amount > 0 && (
          <Card
            className={cn(
              "!p-5",
              isWajib
                ? "!bg-primary-600/10 border border-primary-600/20"
                : "!bg-surface-100 border border-surface-200"
            )}
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-surface-600">Status</span>
                <Badge variant={isWajib ? "primary" : "outline"}>
                  {isWajib ? "Wajib Zakat" : "Belum Wajib"}
                </Badge>
              </div>

              {isWajib && (
                <>
                  <div className="border-t border-surface-200 pt-3">
                    <p className="text-xs text-surface-500 mb-1">
                      Jumlah zakat yang harus dikeluarkan
                    </p>
                    <div className="flex items-baseline gap-1">
                      <span className="text-sm text-surface-500">
                        {selectedType.id === "fitrah"
                          ? "kg"
                          : selectedType.unit}
                      </span>
                      <span className="text-2xl font-bold text-[var(--color-primary-on-surface)] tabular-nums">
                        {formatCurrency(zakatAmount)}
                      </span>
                    </div>
                  </div>

                  {selectedType.id !== "fitrah" && (
                    <p className="text-xs text-surface-400">
                      Dihitung {selectedType.percentage}% dari{" "}
                      {selectedType.unit === "Rp" ? "Rp " : ""}
                      {formatCurrency(amount)} {selectedType.unit !== "Rp" ? selectedType.unit : ""}
                    </p>
                  )}
                </>
              )}

              {!isWajib && selectedType.id !== "fitrah" && (
                <p className="text-xs text-surface-500">
                  Harta Anda belum mencapai nisab ({selectedType.nisabLabel}).
                  Tidak wajib zakat, namun disunnahkan sedekah.
                </p>
              )}
            </div>
          </Card>
        )}

        {/* Disclaimer */}
        <p className="text-[10px] text-surface-400 text-center leading-relaxed px-4">
          Kalkulator ini hanya sebagai perkiraan. Untuk perhitungan yang lebih
          akurat, konsultasikan dengan amil zakat atau lembaga zakat terpercaya.
          Harga emas yang digunakan: Rp {formatCurrency(GOLD_PRICE_PER_GRAM)}/gram.
        </p>
      </div>
    </div>
  );
}
