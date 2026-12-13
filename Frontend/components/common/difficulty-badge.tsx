import type { VariantProps } from "class-variance-authority";
import { useTranslation } from "react-i18next";

import { Badge, type badgeVariants } from "../ui/badge";

type BadgeVariant = NonNullable<VariantProps<typeof badgeVariants>["variant"]>;

export interface DifficultyBadgeProps {
    difficulty?: string | number | null;
    className?: string;
}

const DIFFICULTY_MAP: Record<
    string,
    { labelKey: "difficulty.easy" | "difficulty.medium" | "difficulty.hard"; variant: BadgeVariant }
> = {
    easy: { labelKey: "difficulty.easy", variant: "success" },
    medium: { labelKey: "difficulty.medium", variant: "warning" },
    hard: { labelKey: "difficulty.hard", variant: "destructiveSoft" },
};

function resolveNumericVariant(rating: number): BadgeVariant {
    if (rating <= 1100) return "success";
    if (rating <= 1500) return "warning";
    return "destructiveSoft";
}

export function DifficultyBadge({
    difficulty,
    className,
}: DifficultyBadgeProps) {
    const { t } = useTranslation();

    if (difficulty === null || difficulty === undefined || difficulty === "") {
        return (
            <Badge variant="neutral" className={className}>
                {t("difficulty.unknown")}
            </Badge>
        );
    }

    const raw = String(difficulty).trim();
    const numeric = Number(raw);
    if (raw.length > 0 && Number.isFinite(numeric)) {
        return (
            <Badge variant={resolveNumericVariant(numeric)} className={className}>
                {raw}
            </Badge>
        );
    }

    const matched = DIFFICULTY_MAP[raw.toLowerCase()];
    const label = matched
        ? t(matched.labelKey)
        : raw || t("difficulty.unknown");
    const variant: BadgeVariant = matched?.variant ?? "neutral";

    return (
        <Badge variant={variant} className={className}>
            {label}
        </Badge>
    );
}
