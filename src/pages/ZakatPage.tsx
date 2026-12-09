import { useMemo, useState } from "react";
import { Info } from "lucide-react";
import { AppBar } from "@/components/layout/AppBar";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { cn } from "@/lib/utils";
import { useZakatStore } from "@/stores/zakat.store";
import type { ZakatType } from "@/types";

interface ZakatConfig {
  id: ZakatType;
  name: string;
  description: string;
  nisabLabel: string;
  nisabValue: number;
  percentage: number;
  inputUnit: string;
  outputUnit: string;
  isCurrencyOutput: boolean;
  inputLabel: string;
}

function formatZakatNumber(val: number): string {
  return val.toLocaleString("id-ID", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });
}

export default function ZakatPage() {
  const {
    goldPricePerGram,
    ricePricePerKg,
    setGoldPricePerGram,
    setRicePricePerKg,
  } = useZakatStore();

  const zakatTypes: ZakatConfig[] = useMemo(
    () => [
      {
        id: "maal",
        name: "Zakat Maal",
        description: "Zakat atas harta kekayaan (tabungan, deposito, dll).",
        nisabLabel: "85 gram emas",
        nisabValue: 85 * goldPricePerGram,
        percentage: 2.5,
        inputUnit: "Rp",
        outputUnit: "Rp",
        isCurrencyOutput: true,
        inputLabel: "Total harta bersih (Rp)",
      },
      {
        id: "emas",
        name: "Zakat Emas",
        description:
          "Zakat atas kepemilikan emas yang telah mencapai nisab dan haul (1 tahun).",
        nisabLabel: "85 gram emas",
        nisabValue: 85,
        percentage: 2.5,
        inputUnit: "gram",
        outputUnit: "gram",
        isCurrencyOutput: false,
        inputLabel: "Jumlah emas (gram)",
      },
      {
        id: "perak",
        name: "Zakat Perak",
        description:
          "Zakat atas kepemilikan perak yang telah mencapai nisab dan haul.",
        nisabLabel: "595 gram perak",
        nisabValue: 595,
        percentage: 2.5,
        inputUnit: "gram",
        outputUnit: "gram",
        isCurrencyOutput: false,
        inputLabel: "Jumlah perak (gram)",
      },
      {
        id: "perdagangan",
        name: "Zakat Perdagangan",
        description:
          "Zakat atas aset dagangan yang telah berputar selama 1 tahun (haul).",
        nisabLabel: "85 gram emas",
        nisabValue: 85 * goldPricePerGram,
        percentage: 2.5,
        inputUnit: "Rp",
        outputUnit: "Rp",
        isCurrencyOutput: true,
        inputLabel: "Modal + keuntungan − hutang jatuh tempo (Rp)",
      },
      {
        id: "fitrah",
        name: "Zakat Fitrah",
        description:
          "Zakat wajib di bulan Ramadhan, setara 2,5 kg beras atau makanan pokok per jiwa.",
        nisabLabel: "Wajib bagi setiap Muslim",
        nisabValue: 0,
        percentage: 100,
        inputUnit: "jiwa",
        outputUnit: "kg beras",
        isCurrencyOutput: false,
        inputLabel: "Jumlah jiwa",
      },
    ],
    [goldPricePerGram]
  );

  const [selectedTypeId, setSelectedTypeId] = useState<ZakatType>("maal");
  const [inputValue, setInputValue] = useState("");

  const selectedType =
    zakatTypes.find((t) => t.id === selectedTypeId) ?? zakatTypes[0];

  const rawAmount = parseFloat(inputValue);
  const amount = !Number.isNaN(rawAmount) && rawAmount > 0 ? rawAmount : 0;

  const isWajib =
    selectedType.id === "fitrah"
      ? amount > 0
      : amount >= selectedType.nisabValue && selectedType.nisabValue > 0;

  const zakatAmount =
    selectedType.id === "fitrah"
      ? amount * 2.5
      : isWajib
        ? (amount * selectedType.percentage) / 100
        : 0;

  const fitrahInIdr =
    selectedType.id === "fitrah" ? zakatAmount * ricePricePerKg : 0;

  const usesGoldPrice =
    selectedType.id === "maal" || selectedType.id === "perdagangan";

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
        <div
          className="flex gap-2 overflow-x-auto scrollbar-hide pb-1 -mx-4 px-4"
          role="tablist"
          aria-label="Jenis zakat"
        >
          {zakatTypes.map((type) => (
            <button
              key={type.id}
              type="button"
              role="tab"
              aria-selected={selectedType.id === type.id}
              onClick={() => {
                setSelectedTypeId(type.id);
                setInputValue("");
              }}
              className={cn(
                "shrink-0 px-3.5 py-2 rounded-xl text-xs font-medium transition-all",
                selectedType.id === type.id
                  ? "bg-primary-600 text-white shadow-md"
                  : "bg-surface-100 text-surface-700 border border-surface-200 hover:bg-surface-200"
              )}
            >
              {type.name}
            </button>
          ))}
        </div>

        {/* Info card */}
        <Card className="bg-blue-600/10 border border-blue-600/20">
          <div className="flex items-start gap-2.5">
            <Info
              className="w-4 h-4 text-blue-700 dark:text-blue-400 mt-0.5 shrink-0"
              aria-hidden="true"
            />
            <div>
              <p className="text-sm font-medium text-surface-900">
                {selectedType.name}
              </p>
              <p className="text-xs text-surface-600 mt-1">
                {selectedType.description}
              </p>
              <p className="text-xs text-surface-600 mt-1">
                <strong>Nisab:</strong> {selectedType.nisabLabel}
                {usesGoldPrice &&
                  selectedType.nisabValue > 0 &&
                  ` (≈ Rp ${formatZakatNumber(selectedType.nisabValue)})`}
              </p>
            </div>
          </div>
        </Card>

        {/* Configurable benchmark price */}
        {usesGoldPrice && (
          <Card>
            <label
              htmlFor="gold-price-input"
              className="block text-xs font-medium text-surface-600 mb-1.5"
            >
              Harga Emas Saat Ini (Rp / gram)
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs text-surface-500">
                Rp
              </span>
              <input
                id="gold-price-input"
                type="number"
                inputMode="numeric"
                min="0"
                step="10000"
                value={goldPricePerGram}
                onChange={(e) =>
                  setGoldPricePerGram(Number(e.target.value) || 0)
                }
                className="w-full pl-10 pr-4 py-2 text-sm font-semibold bg-surface-100 border border-surface-200 rounded-xl text-surface-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-primary-500/40"
              />
            </div>
          </Card>
        )}

        {selectedType.id === "fitrah" && (
          <Card>
            <label
              htmlFor="rice-price-input"
              className="block text-xs font-medium text-surface-600 mb-1.5"
            >
              Harga Beras (Rp / kg — opsional untuk estimasi uang)
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs text-surface-500">
                Rp
              </span>
              <input
                id="rice-price-input"
                type="number"
                inputMode="numeric"
                min="0"
                step="500"
                value={ricePricePerKg}
                onChange={(e) =>
                  setRicePricePerKg(Number(e.target.value) || 0)
                }
                className="w-full pl-10 pr-4 py-2 text-sm font-semibold bg-surface-100 border border-surface-200 rounded-xl text-surface-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-primary-500/40"
              />
            </div>
          </Card>
        )}

        {/* Main Input */}
        <Card>
          <label
            htmlFor="zakat-amount-input"
            className="block text-sm font-medium text-surface-700 mb-2"
          >
            {selectedType.inputLabel}
          </label>
          <div className="relative">
            {selectedType.inputUnit === "Rp" && (
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm text-surface-500 font-medium">
                Rp
              </span>
            )}
            <input
              id="zakat-amount-input"
              type="number"
              inputMode="decimal"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="0"
              min="0"
              className={cn(
                "w-full py-3 text-lg font-semibold bg-surface-100 border border-surface-200 rounded-xl text-surface-900 focus:outline-none focus:ring-2 focus:ring-primary-500/40 focus:border-primary-500 transition-all tabular-nums",
                selectedType.inputUnit === "Rp" ? "pl-11 pr-4" : "pl-4 pr-16"
              )}
            />
            {selectedType.inputUnit !== "Rp" && (
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm text-surface-500">
                {selectedType.inputUnit}
              </span>
            )}
          </div>
        </Card>

        {/* Results */}
        {amount > 0 && (
          <Card
            className={cn(
              "p-5",
              isWajib
                ? "bg-primary-600/10 border border-primary-600/25"
                : "bg-surface-100 border border-surface-200"
            )}
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-surface-600">Status</span>
                <Badge variant={isWajib ? "primary" : "outline"}>
                  {isWajib ? "Wajib Zakat" : "Belum Wajib"}
                </Badge>
              </div>

              {isWajib ? (
                <>
                  <div className="border-t border-surface-200 pt-3">
                    <p className="text-xs text-surface-500 mb-1">
                      Jumlah zakat yang harus dikeluarkan
                    </p>
                    <p className="text-2xl font-bold text-[var(--color-primary-on-surface)] tabular-nums">
                      {selectedType.isCurrencyOutput
                        ? `Rp ${formatZakatNumber(zakatAmount)}`
                        : `${formatZakatNumber(zakatAmount)} ${selectedType.outputUnit}`}
                    </p>
                    {selectedType.id === "fitrah" && fitrahInIdr > 0 && (
                      <p className="text-sm font-medium text-surface-700 mt-1 tabular-nums">
                        Atau setara Rp {formatZakatNumber(fitrahInIdr)} (
                        {formatZakatNumber(amount)} jiwa × 2,5 kg × Rp{" "}
                        {formatZakatNumber(ricePricePerKg)})
                      </p>
                    )}
                  </div>

                  {selectedType.id !== "fitrah" && (
                    <p className="text-xs text-surface-500">
                      Dihitung {selectedType.percentage}% dari{" "}
                      {selectedType.inputUnit === "Rp"
                        ? `Rp ${formatZakatNumber(amount)}`
                        : `${formatZakatNumber(amount)} ${selectedType.inputUnit}`}
                    </p>
                  )}
                </>
              ) : (
                <p className="text-xs text-surface-600">
                  Harta Anda belum mencapai nisab ({selectedType.nisabLabel}).
                  Belum wajib zakat, namun tetap disunnahkan bersedekah.
                </p>
              )}
            </div>
          </Card>
        )}

        {/* Disclaimer */}
        <p className="text-[11px] text-surface-500 text-center leading-relaxed px-4">
          Kalkulator ini bersifat perkiraan. Sesuaikan harga emas/beras terbaru
          atau konsultasikan dengan amil/lembaga zakat (BAZNAS/LAZ) setempat.
        </p>
      </div>
    </div>
  );
}
