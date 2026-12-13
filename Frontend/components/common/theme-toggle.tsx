import { Moon, Sun } from "lucide-react";
import { useTranslation } from "react-i18next";

import useTheme from "../../hooks/useTheme";
import { cn } from "../../lib/utils";
import { Button } from "../ui/button";

export type ThemeToggleSize = "default" | "sm" | "icon";

export interface ThemeToggleProps {
    className?: string;
    size?: ThemeToggleSize;
}

export function ThemeToggle({ className, size = "icon" }: ThemeToggleProps) {
    const { t } = useTranslation();
    const { theme, toggle } = useTheme();
    const isDark = theme === "dark";
    const label = isDark
        ? t("common.switchThemeLight")
        : t("common.switchThemeDark");

    return (
        <Button
            type="button"
            variant="ghost"
            size={size}
            onClick={toggle}
            aria-label={label}
            title={label}
            className={cn("text-muted-foreground hover:text-foreground", className)}
        >
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </Button>
    );
}
