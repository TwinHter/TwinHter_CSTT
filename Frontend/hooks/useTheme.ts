import { useCallback } from "react";
import { useTheme as useNextTheme } from "next-themes";

export default function useTheme() {
    const { resolvedTheme, setTheme } = useNextTheme();
    const theme = resolvedTheme === "dark" ? "dark" : "light";

    const toggle = useCallback(() => {
        setTheme(theme === "dark" ? "light" : "dark");
    }, [theme, setTheme]);

    return { theme, setTheme, toggle };
}
