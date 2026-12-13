import { Globe } from "lucide-react";

import { useLanguage } from "../../hooks/useLanguage";
import { cn } from "../../lib/utils";
import { Button } from "../ui/button";

export type LanguageToggleSize = "default" | "sm";

export interface LanguageToggleProps {
    className?: string;
    size?: LanguageToggleSize;
}

export function LanguageToggle({
    className,
    size = "sm",
}: LanguageToggleProps) {
    const { language, isEnglish, toggleLanguage, t } = useLanguage();

    const nextLanguageName = isEnglish
        ? t("common.languageVi")
        : t("common.languageEn");
    const label = t("common.switchLanguage", { language: nextLanguageName });

    return (
        <Button
            type="button"
            variant="outline"
            size={size}
            onClick={toggleLanguage}
            aria-label={label}
            title={label}
            className={cn(
                "h-8 gap-1.5 rounded-lg px-2.5 text-xs font-semibold text-muted-foreground hover:text-foreground",
                className
            )}
        >
            <Globe className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="uppercase tracking-wide">{language}</span>
        </Button>
    );
}
