"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { useSession } from "next-auth/react";

export type Currency = "INR" | "USD" | "EUR" | "GBP";

export interface Settings {
  currency: Currency;
  darkMode: boolean;
  emailNotifications: boolean;
  budgetAlerts: boolean;
  aiInsights: boolean;
}

interface SettingsContextType {
  settings: Settings | null;
  loading: boolean;
  updateSettings: (partial: Partial<Settings>) => Promise<void>;
}

const SettingsContext = createContext<SettingsContextType | null>(null);

const DEFAULT_SETTINGS: Settings = {
  currency: "INR",
  darkMode: false,
  emailNotifications: true,
  budgetAlerts: true,
  aiInsights: true,
};

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const { data: session, status } = useSession();
  const [settings, setSettings] = useState<Settings | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const savedTheme = localStorage.getItem("theme");
      if (savedTheme === "dark") {
        document.documentElement.classList.add("dark");
      } else if (savedTheme === "light") {
        document.documentElement.classList.remove("dark");
      }
    } catch {
      // Ignore localStorage access issues in unsupported environments.
    }
  }, []);

  // Load settings on session change
  useEffect(() => {
    if (status === "unauthenticated") {
      setSettings(null);
      setLoading(false);
      return;
    }

    if (status !== "authenticated") {
      return;
    }

    loadSettings();
  }, [status, session?.user?.id]);

  // Apply dark mode whenever settings change
  useEffect(() => {
    if (!settings) return;

    if (settings.darkMode) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("theme", "light");
    }
  }, [settings?.darkMode]);

  async function loadSettings() {
    try {
      setLoading(true);
      const response = await fetch("/api/settings");

      if (!response.ok) {
        throw new Error("Failed to load settings");
      }

      const data = await response.json();
      setSettings(data);
    } catch (error) {
      console.error("Error loading settings:", error);
      const fallbackDarkMode =
        typeof window !== "undefined" &&
        localStorage.getItem("theme") === "dark";

      setSettings({
        ...DEFAULT_SETTINGS,
        darkMode: fallbackDarkMode,
      });
    } finally {
      setLoading(false);
    }
  }

  async function updateSettings(partial: Partial<Settings>) {
    if (!settings) return;

    try {
      // Optimistic update
      const newSettings = { ...settings, ...partial };
      setSettings(newSettings);

      // Send to server
      const response = await fetch("/api/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(partial),
      });

      if (!response.ok) {
        throw new Error("Failed to update settings");
      }

      const data = await response.json();
      setSettings({
        currency: data.currency,
        darkMode: data.darkMode,
        emailNotifications: data.emailNotifications,
        budgetAlerts: data.budgetAlerts,
        aiInsights: data.aiInsights,
      });
    } catch (error) {
      console.error("Error updating settings:", error);
      // Revert on error
      await loadSettings();
    }
  }

  return (
    <SettingsContext.Provider value={{ settings, loading, updateSettings }}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  const context = useContext(SettingsContext);
  if (!context) {
    throw new Error("useSettings must be used within SettingsProvider");
  }
  return context;
}
