export interface Reading {
  id: string;
  name: string;
  arabic: string;
  latin: string;
  translation: string;
  note?: string;
}

export interface Step {
  order: number;
  name: string;
  description: string;
  readings: Reading[];
}

export interface SholatGuide {
  id: string;
  name: string;
  type: "wajib" | "sunnah";
  description: string;
  rakaat: number;
  icon: string;
  steps?: Step[];
}
