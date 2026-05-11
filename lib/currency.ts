import type { Currency } from "./settings-context";

const CURRENCY_CONFIG: Record<Currency, { symbol: string; locale: string; code: string }> = {
  INR: {
    symbol: "₹",
    locale: "en-IN",
    code: "INR",
  },
  USD: {
    symbol: "$",
    locale: "en-US",
    code: "USD",
  },
  EUR: {
    symbol: "€",
    locale: "en-DE",
    code: "EUR",
  },
  GBP: {
    symbol: "£",
    locale: "en-GB",
    code: "GBP",
  },
};

export function formatCurrency(amount: number, currency: Currency = "INR"): string {
  const config = CURRENCY_CONFIG[currency];

  return new Intl.NumberFormat(config.locale, {
    style: "currency",
    currency: config.code,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function getCurrencySymbol(currency: Currency = "INR"): string {
  return CURRENCY_CONFIG[currency].symbol;
}

export function getCurrencyConfig(currency: Currency = "INR") {
  return CURRENCY_CONFIG[currency];
}
