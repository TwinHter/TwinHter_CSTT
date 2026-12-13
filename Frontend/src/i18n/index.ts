import i18n from "i18next";
import { initReactI18next } from "react-i18next";

import en from "./locales/en.json";
import vi from "./locales/vi.json";

const viTranslation: typeof en = vi;

export const SUPPORTED_LANGUAGES = ["en", "vi"] as const;
export type AppLanguage = (typeof SUPPORTED_LANGUAGES)[number];

const LANGUAGE_STORAGE_KEY = "twinlearn.language";

function normalizeLanguage(value: string | null | undefined): AppLanguage {
    return value === "vi" ? "vi" : "en";
}

function getInitialLanguage(): AppLanguage {
    if (typeof window === "undefined") {
        return "en";
    }

    try {
        const stored = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
        return normalizeLanguage(stored);
    } catch {
        return "en";
    }
}

function syncDocumentLanguage(language: AppLanguage): void {
    if (typeof document !== "undefined") {
        document.documentElement.lang = language;
    }
}

function persistLanguage(language: AppLanguage): void {
    if (typeof window === "undefined") {
        return;
    }

    try {
        window.localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
    } catch {
        // Ignore storage quota / privacy mode errors
    }
}

const initialLanguage = getInitialLanguage();

void i18n.use(initReactI18next).init({
    resources: {
        en: { translation: en },
        vi: { translation: viTranslation },
    },
    lng: initialLanguage,
    fallbackLng: "en",
    supportedLngs: [...SUPPORTED_LANGUAGES],
    interpolation: {
        escapeValue: false,
    },
});

syncDocumentLanguage(initialLanguage);

i18n.on("languageChanged", (lng) => {
    const normalized = normalizeLanguage(lng);
    syncDocumentLanguage(normalized);
    persistLanguage(normalized);
});

export function getAppLanguage(): AppLanguage {
    return normalizeLanguage(i18n.language);
}

export function setAppLanguage(language: AppLanguage): Promise<unknown> {
    return i18n.changeLanguage(normalizeLanguage(language));
}

export default i18n;
