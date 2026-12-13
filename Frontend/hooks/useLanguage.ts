import { useCallback } from "react";
import { useTranslation } from "react-i18next";

import { setAppLanguage, type AppLanguage } from "../src/i18n";

export function useLanguage() {
    const { t, i18n } = useTranslation();

    const language: AppLanguage = i18n.language === "vi" ? "vi" : "en";
    const isEnglish = language === "en";
    const isVietnamese = language === "vi";

    const setLanguage = useCallback((nextLanguage: AppLanguage) => {
        void setAppLanguage(nextLanguage);
    }, []);

    const toggleLanguage = useCallback(() => {
        void setAppLanguage(language === "en" ? "vi" : "en");
    }, [language]);

    return {
        language,
        isEnglish,
        isVietnamese,
        setLanguage,
        toggleLanguage,
        t,
    };
}

export default useLanguage;
