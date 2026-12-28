"use client";

import { Moon, Sun } from "lucide-react";

import { Button } from "@/Components/ui/button";

const THEME_STORAGE_KEY = "aethertech-theme";

export function ThemeToggle() {
  function toggleTheme() {
    const isDark = document.documentElement.classList.toggle("dark");

    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, isDark ? "dark" : "light");
    } catch {
      // localStorage can be unavailable (private mode); the theme still applies for this session.
    }
  }

  return (
    <Button
      type="button"
      variant="outline"
      size="icon"
      className="rounded-full bg-card"
      aria-label="Toggle color theme"
      onClick={toggleTheme}
    >
      <span className="dark:hidden">
        <Moon size={18} aria-hidden="true" />
      </span>
      <span className="hidden dark:block">
        <Sun size={18} aria-hidden="true" />
      </span>
    </Button>
  );
}
