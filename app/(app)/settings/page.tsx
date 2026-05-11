"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import {
  Bell,
  Shield,
  Moon,
  Wallet,
  Sparkles,
  Check,
  AlertCircle,
} from "lucide-react";
import { useSettings } from "@/lib/settings-context";
import type { Settings } from "@/lib/settings-context";

type LocalSettings = Settings;

export default function SettingsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const { settings, loading, updateSettings } = useSettings();

  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [localSettings, setLocalSettings] = useState<LocalSettings>({
    currency: "INR" as const,
    darkMode: false,
    emailNotifications: true,
    budgetAlerts: true,
    aiInsights: true,
  });

  // Redirect if not authenticated
  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/sign-in");
    }
  }, [status, router]);

  // Sync with global settings
  useEffect(() => {
    if (settings) {
      setLocalSettings(settings);
    }
  }, [settings]);

  if (status === "loading" || loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <p className="text-stone-600 dark:text-[#B6BDC9]">Loading settings...</p>
      </div>
    );
  }

  if (!session) return null;

  async function handleSave() {
    try {
      setSaving(true);
      setMessage(null);

      await updateSettings(localSettings);

      setMessage({
        type: "success",
        text: "Settings saved successfully.",
      });

      setTimeout(() => setMessage(null), 3000);
    } catch (error) {
      console.error("Save error:", error);
      setMessage({
        type: "error",
        text: "Failed to save settings. Please try again.",
      });
    } finally {
      setSaving(false);
    }
  }

  async function handleDarkModeToggle() {
    const nextDarkMode = !localSettings.darkMode;

    setLocalSettings({
      ...localSettings,
      darkMode: nextDarkMode,
    });

    try {
      await updateSettings({ darkMode: nextDarkMode });
    } catch {
      setMessage({
        type: "error",
        text: "Unable to update dark mode right now.",
      });
    }
  }

  const hasChanges = JSON.stringify(settings) !== JSON.stringify(localSettings);

  return (
    <div className="space-y-6 md:space-y-8">
      {/* Heading */}
      <div>
        <h1 className="text-2xl md:text-3xl lg:text-4xl font-bold tracking-tight text-stone-900 dark:text-[#F3F4F6]">
          Settings
        </h1>

        <p className="mt-1 md:mt-2 text-sm md:text-base lg:text-lg text-stone-600 dark:text-[#B6BDC9]">
          Manage your preferences, notifications, AI features, and account experience.
        </p>
         {/* Save Button */}
      <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-4">
        {hasChanges && (
          <p className="text-xs md:text-sm font-medium text-amber-700 dark:text-amber-300">
            You have unsaved changes.
          </p>
        )}

        <button
          onClick={handleSave}
          disabled={saving || !hasChanges}
          className="
            inline-flex items-center justify-center gap-2
            rounded-2xl bg-teal-700 px-5 md:px-6 py-3
            text-xs md:text-sm font-semibold text-white
            transition-colors duration-300 hover:bg-teal-800 disabled:opacity-50 disabled:cursor-not-allowed
            dark:bg-[#14B8A6] dark:hover:bg-[#0D9488]
          "
        >
          <Check className="h-4 w-4" />
          {saving ? "Saving..." : "Save Settings"}
        </button>
      </div>
      </div>


      {/* Message Alert */}
      {message && (
        <div
          className={`rounded-2xl p-4 flex items-center gap-3 ${
            message.type === "success"
              ? "bg-teal-50 text-teal-700 dark:bg-[rgba(20,184,166,0.12)] dark:text-[#2DD4BF]"
              : "bg-red-50 text-red-700 dark:bg-[rgba(239,68,68,0.12)] dark:text-[#FCA5A5]"
          }`}
        >
          {message.type === "success" ? (
            <Check className="h-5 w-5 shrink-0" />
          ) : (
            <AlertCircle className="h-5 w-5 shrink-0" />
          )}
          <p className="text-sm font-medium">{message.text}</p>
        </div>
      )}

      {/* Settings Grid */}
      <div className="grid gap-6 md:gap-8 lg:grid-cols-2">
        {/* Preferences */}
        <section className="rounded-3xl border border-stone-200 bg-white p-6 md:p-8 shadow-sm dark:border-[#2B3548] dark:bg-[#1B2230] dark:hover:bg-[#212938]">
          <div className="flex items-start md:items-center gap-3 flex-col md:flex-row">
            <div className="rounded-2xl bg-teal-100 p-3 text-teal-700 dark:bg-teal-950 dark:text-teal-400 shrink-0">
              <Wallet className="h-5 w-5" />
            </div>

            <div className="min-w-0">
              <h2 className="text-lg md:text-xl font-semibold text-stone-900 dark:text-[#F3F4F6]">
                Preferences
              </h2>

              <p className="text-xs md:text-sm text-stone-500 dark:text-[#8B95A7]">
                Personalize your dashboard.
              </p>
            </div>
          </div>

          <div className="mt-6 md:mt-8 space-y-6">
            {/* Currency */}
            <div>
              <label className="mb-2 block text-xs md:text-sm font-medium text-stone-700 dark:text-[#B6BDC9]">
                Currency
              </label>

              <select
                value={localSettings.currency}
                onChange={(e) =>
                  setLocalSettings({
                    ...localSettings,
                    currency: e.target.value as any,
                  })
                }
                className="
                  w-full rounded-2xl border border-stone-300 dark:border-[#374151]
                  bg-white dark:bg-[#111827] px-4 py-3 text-sm text-stone-900 dark:text-[#F3F4F6] outline-none
                  transition-colors duration-300 focus:border-teal-700 dark:focus:border-teal-500 dark:focus:ring-2 dark:focus:ring-teal-500/20
                "
              >
                <option value="INR">INR (₹)</option>
                <option value="USD">USD ($)</option>
                <option value="EUR">EUR (€)</option>
                <option value="GBP">GBP (£)</option>
              </select>
            </div>

            {/* Dark Mode */}
            <ToggleCard
              icon={<Moon className="h-5 w-5" />}
              title="Dark Mode"
              description="Enable dark appearance."
              checked={localSettings.darkMode}
              onChange={handleDarkModeToggle}
            />
          </div>
        </section>

        {/* AI Settings */}
        <section className="rounded-3xl border border-stone-200 bg-white p-6 md:p-8 shadow-sm dark:border-[#2B3548] dark:bg-[#1B2230] dark:hover:bg-[#212938]">
          <div className="flex items-start md:items-center gap-3 flex-col md:flex-row">
            <div className="rounded-2xl bg-indigo-100 p-3 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-400 shrink-0">
              <Sparkles className="h-5 w-5" />
            </div>

            <div className="min-w-0">
              <h2 className="text-lg md:text-xl font-semibold text-stone-900 dark:text-[#F3F4F6]">
                AI Features
              </h2>

              <p className="text-xs md:text-sm text-stone-500 dark:text-[#8B95A7]">
                Configure AI-powered tools.
              </p>
            </div>
          </div>

          <div className="mt-6 md:mt-8 space-y-6">
            <ToggleCard
              icon={<Sparkles className="h-5 w-5" />}
              title="AI Insights"
              description="Generate spending insights."
              checked={localSettings.aiInsights}
              onChange={() =>
                setLocalSettings({
                  ...localSettings,
                  aiInsights: !localSettings.aiInsights,
                })
              }
            />

            <div className="flex items-center justify-between rounded-2xl border border-stone-200 dark:border-[#2B3548] bg-stone-50 dark:bg-[#151922] p-4 md:p-5">
              <div className="flex items-start gap-3 md:gap-4 min-w-0">
                <div className="rounded-xl bg-white dark:bg-[#111827] p-2 md:p-3 text-stone-700 dark:text-[#B6BDC9] shrink-0">
                  <Sparkles className="h-5 w-5" />
                </div>

                <div className="min-w-0">
                  <h3 className="font-semibold text-stone-900 dark:text-[#F3F4F6] text-sm md:text-base">
                    Auto Categorization
                  </h3>

                  <p className="mt-1 text-xs md:text-sm text-stone-500 dark:text-[#8B95A7]">
                    Categorize expenses automatically.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <span className="text-xs font-medium text-teal-700 dark:text-[#2DD4BF] whitespace-nowrap">Always On</span>
              </div>
            </div>
          </div>
        </section>

        {/* Notifications */}
        <section className="rounded-3xl border border-stone-200 bg-white p-6 md:p-8 shadow-sm dark:border-[#2B3548] dark:bg-[#1B2230] dark:hover:bg-[#212938]">
          <div className="flex items-start md:items-center gap-3 flex-col md:flex-row">
            <div className="rounded-2xl bg-amber-100 p-3 text-amber-700 dark:bg-amber-950 dark:text-amber-400 shrink-0">
              <Bell className="h-5 w-5" />
            </div>

            <div className="min-w-0">
              <h2 className="text-lg md:text-xl font-semibold text-stone-900 dark:text-[#F3F4F6]">
                Notifications
              </h2>

              <p className="text-xs md:text-sm text-stone-500 dark:text-[#8B95A7]">
                Control alerts and reminders.
              </p>
            </div>
          </div>

          <div className="mt-6 md:mt-8 space-y-6">
            <ToggleCard
              icon={<Bell className="h-5 w-5" />}
              title="Budget Alerts"
              description="Notify when approaching limits."
              checked={localSettings.budgetAlerts}
              onChange={() =>
                setLocalSettings({
                  ...localSettings,
                  budgetAlerts: !localSettings.budgetAlerts,
                })
              }
            />

            <ToggleCard
              icon={<Bell className="h-5 w-5" />}
              title="Email Notifications"
              description="Receive updates via email."
              checked={localSettings.emailNotifications}
              onChange={() =>
                setLocalSettings({
                  ...localSettings,
                  emailNotifications: !localSettings.emailNotifications,
                })
              }
            />
          </div>
        </section>

        {/* Security */}
        <section className="rounded-3xl border border-stone-200 bg-white p-6 md:p-8 shadow-sm dark:border-[#2B3548] dark:bg-[#1B2230] dark:hover:bg-[#212938]">
          <div className="flex items-start md:items-center gap-3 flex-col md:flex-row">
            <div className="rounded-2xl bg-rose-100 p-3 text-rose-700 dark:bg-rose-950 dark:text-rose-400 shrink-0">
              <Shield className="h-5 w-5" />
            </div>

            <div className="min-w-0">
              <h2 className="text-lg md:text-xl font-semibold text-stone-900 dark:text-[#F3F4F6]">
                Security
              </h2>

              <p className="text-xs md:text-sm text-stone-500 dark:text-[#8B95A7]">
                Manage account protection.
              </p>
            </div>
          </div>

          <div className="mt-6 md:mt-8 space-y-4">
            <div className="rounded-2xl border border-stone-200 dark:border-[#2B3548] bg-stone-50 dark:bg-[#151922] p-4 md:p-5">
              <h3 className="font-semibold text-stone-900 dark:text-[#F3F4F6] text-sm md:text-base">
                Password Protection
              </h3>

              <p className="mt-1 text-xs md:text-sm text-stone-500 dark:text-[#8B95A7]">
                Your account uses encrypted password storage.
              </p>
            </div>

            <div className="rounded-2xl border border-stone-200 dark:border-[#2B3548] bg-stone-50 dark:bg-[#151922] p-4 md:p-5">
              <h3 className="font-semibold text-stone-900 dark:text-[#F3F4F6] text-sm md:text-base">
                Session Security
              </h3>

              <p className="mt-1 text-xs md:text-sm text-stone-500 dark:text-[#8B95A7]">
                Secure authentication via NextAuth.
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

function ToggleCard({
  icon,
  title,
  description,
  checked,
  onChange,
  disabled = false,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  checked: boolean;
  onChange: () => void;
  disabled?: boolean;
}) {
  return (
    <div className="flex items-center justify-between rounded-2xl border border-stone-200 dark:border-[#2B3548] bg-stone-50 dark:bg-[#151922] p-4 md:p-5">
      <div className="flex items-start gap-3 md:gap-4 min-w-0">
        <div className="rounded-xl bg-white dark:bg-[#111827] p-2 md:p-3 text-stone-700 dark:text-[#B6BDC9] shrink-0">
          {icon}
        </div>

        <div className="min-w-0">
          <h3 className="font-semibold text-stone-900 dark:text-[#F3F4F6] text-sm md:text-base">
            {title}
          </h3>

          <p className="mt-1 text-xs md:text-sm text-stone-500 dark:text-[#8B95A7]">
            {description}
          </p>
        </div>
      </div>

      <button
        disabled={disabled}
        onClick={onChange}
        className={`
          relative h-7 w-12 rounded-full transition-all duration-300 flex-shrink-0 border
          ${
            checked
              ? "bg-teal-700 border-teal-700 dark:bg-[#14B8A6] dark:border-[#14B8A6]"
              : "bg-stone-300 border-stone-300 dark:bg-[#1F2937] dark:border-[#374151]"
          }
          ${disabled ? "opacity-60 cursor-not-allowed" : ""}
        `}
        aria-pressed={checked}
      >
        <span
          className={`
            absolute top-1 h-5 w-5 rounded-full bg-white shadow-sm transition-all duration-300
            ${
              checked
                ? "right-0.5"
                : "left-0.5"
            }
          `}
        />
      </button>
    </div>
  );
}