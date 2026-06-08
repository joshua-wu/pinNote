import { useEffect } from "react";
import { useAppStore } from "../stores/appStore";
import { loadAppConfig } from "../lib/tauriCommands";

export function useTheme() {
  const theme = useAppStore((s) => s.theme);
  const setTheme = useAppStore((s) => s.setTheme);

  useEffect(() => {
    loadAppConfig()
      .then((config) => {
        if (config.theme) {
          setTheme(config.theme as "system" | "light" | "dark");
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const root = document.documentElement;

    if (theme === "system") {
      const mq = window.matchMedia("(prefers-color-scheme: dark)");
      const apply = () => {
        root.classList.toggle("dark", mq.matches);
      };
      apply();
      mq.addEventListener("change", apply);
      return () => mq.removeEventListener("change", apply);
    }

    root.classList.toggle("dark", theme === "dark");
  }, [theme]);
}
