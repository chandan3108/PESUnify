import React, { createContext, useContext, useState, useEffect } from "react";

export type ThemeMode = "light" | "dark";
export type GradientTheme = "green" | "sunset" | "blue" | "pink";

interface ThemeContextType {
  mode: ThemeMode;
  setMode: (mode: ThemeMode) => void;
  toggleMode: () => void;
  gradient: GradientTheme;
  setGradient: (gradient: GradientTheme) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [mode, setModeState] = useState<ThemeMode>(() => {
    const saved = localStorage.getItem("pesunify_mode") || localStorage.getItem("campusconnect_mode");
    if (saved === "light" || saved === "dark") return saved;
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  });

  const [gradient, setGradientState] = useState<GradientTheme>(() => {
    const saved = localStorage.getItem("pesunify_gradient") || localStorage.getItem("campusconnect_gradient");
    if (saved === "green" || saved === "sunset" || saved === "blue" || saved === "pink") {
      return saved;
    }
    return "blue";
  });

  useEffect(() => {
    const root = document.documentElement;
    if (mode === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    root.setAttribute("data-theme", gradient);
    localStorage.setItem("pesunify_mode", mode);
    localStorage.setItem("pesunify_gradient", gradient);
  }, [mode, gradient]);

  const setMode = (newMode: ThemeMode) => {
    setModeState(newMode);
  };

  const toggleMode = () => {
    setModeState((prev) => (prev === "dark" ? "light" : "dark"));
  };

  const setGradient = (newGradient: GradientTheme) => {
    setGradientState(newGradient);
  };

  return (
    <ThemeContext.Provider value={{ mode, setMode, toggleMode, gradient, setGradient }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = (): ThemeContextType => {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used within ThemeProvider");
  return ctx;
};
