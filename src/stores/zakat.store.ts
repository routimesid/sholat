import { create } from "zustand";
import { persist } from "zustand/middleware";

interface ZakatConfigState {
  goldPricePerGram: number;
  ricePricePerKg: number;
  setGoldPricePerGram: (price: number) => void;
  setRicePricePerKg: (price: number) => void;
}

export const DEFAULT_GOLD_PRICE_PER_GRAM = 1_800_000;
export const DEFAULT_RICE_PRICE_PER_KG = 15_000;

export const useZakatStore = create<ZakatConfigState>()(
  persist(
    (set) => ({
      goldPricePerGram: DEFAULT_GOLD_PRICE_PER_GRAM,
      ricePricePerKg: DEFAULT_RICE_PRICE_PER_KG,

      setGoldPricePerGram: (price) =>
        set({ goldPricePerGram: Math.max(0, Math.round(price)) }),

      setRicePricePerKg: (price) =>
        set({ ricePricePerKg: Math.max(0, Math.round(price)) }),
    }),
    { name: "ibadah-zakat-config" }
  )
);
