import { create } from "zustand";
import { isExampleMode } from "@/lib/example/mode";

const STORAGE_KEY = "drivecell-prices-visible";

/** No exemplo a escolha vale só na visita: não mexe na preferência de quem também usa a app. */
function store(visible: boolean) {
  if (typeof window === "undefined" || isExampleMode()) return;
  localStorage.setItem(STORAGE_KEY, String(visible));
}

type PreferencesStore = {
  pricesVisible: boolean;
  setPricesVisible: (visible: boolean) => void;
  togglePricesVisible: () => void;
  hydrate: () => void;
};

function getStored(): boolean {
  if (typeof window === "undefined") return false;
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored === "false") return false;
  if (stored === "true") return true;
  return false;
}

export const usePreferencesStore = create<PreferencesStore>((set, get) => ({
  pricesVisible: false,

  setPricesVisible: (visible) => {
    store(visible);
    set({ pricesVisible: visible });
  },

  togglePricesVisible: () => {
    const next = !get().pricesVisible;
    store(next);
    set({ pricesVisible: next });
  },

  hydrate: () => {
    if (isExampleMode()) return;
    set({ pricesVisible: getStored() });
  },
}));
