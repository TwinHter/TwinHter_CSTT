import type { VariantProps } from "class-variance-authority";

import { Badge, type badgeVariants } from "../ui/badge";

type BadgeVariant = NonNullable<VariantProps<typeof badgeVariants>["variant"]>;

export interface DifficultyBadgeProps {
    difficulty?: string | number | null;
    className?: string;
}

const DIFFICULTY_MAP: Record<string, { label: string; variant: BadgeVariant }> =
    {
        easy: { label: "Dễ", variant: "success" },
        medium: { label: "Trung bình", variant: "warning" },
        hard: { label: "Khó", variant: "destructiveSoft" },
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
    if (difficulty === null || difficulty === undefined || difficulty === "") {
        return (
            <Badge variant="neutral" className={className}>
                Không rõ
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
    const label = matched?.label ?? (raw || "Không rõ");
    const variant: BadgeVariant = matched?.variant ?? "neutral";

    return (
        <Badge variant={variant} className={className}>
            {label}
        </Badge>
    );
}
