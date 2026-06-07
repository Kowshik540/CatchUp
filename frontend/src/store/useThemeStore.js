import { create } from "zustand";

const STORAGE_KEY = "catchup_theme";

function applyTheme(theme) {
  const root = document.documentElement;
  root.setAttribute("data-theme", theme);
  if (theme === "catchup_light") {
    root.classList.remove("dark");
  } else {
    root.classList.add("dark");
  }
}

const savedTheme = localStorage.getItem(STORAGE_KEY) || "catchup_dark";
applyTheme(savedTheme);

export const useThemeStore = create((set, get) => ({
  theme: savedTheme,

  toggleTheme: () => {
    const next = get().theme === "catchup_dark" ? "catchup_light" : "catchup_dark";
    localStorage.setItem(STORAGE_KEY, next);
    applyTheme(next);
    set({ theme: next });
  },

  setTheme: (theme) => {
    localStorage.setItem(STORAGE_KEY, theme);
    applyTheme(theme);
    set({ theme });
  },
}));
