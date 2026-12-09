export type { Reading, Step, SholatGuide } from "./types";
export { COMMON_READINGS, r } from "./readings";

import type { SholatGuide } from "./types";

import subuh from "./subuh.json";
import dzuhur from "./dzuhur.json";
import ashar from "./ashar.json";
import maghrib from "./maghrib.json";
import isya from "./isya.json";
import tahajjud from "./tahajjud.json";
import dhuha from "./dhuha.json";
import rawatib from "./rawatib.json";
import witir from "./witir.json";
import istikharah from "./istikharah.json";
import jumat from "./jumat.json";
import jenazah from "./jenazah.json";
import tarawih from "./tarawih.json";
import eid from "./eid.json";

export const guides: SholatGuide[] = [
  subuh,
  dzuhur,
  ashar,
  maghrib,
  isya,
  jumat,
  jenazah,
  tahajjud,
  dhuha,
  rawatib,
  witir,
  tarawih,
  eid,
  istikharah,
] as SholatGuide[];

// Re-export individual guides for direct access
export {
  subuh,
  dzuhur,
  ashar,
  maghrib,
  isya,
  jumat,
  jenazah,
  tahajjud,
  dhuha,
  rawatib,
  witir,
  tarawih,
  eid,
  istikharah,
};
