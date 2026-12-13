"use client";

import { useState, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { Bot, GraduationCap, Puzzle } from "lucide-react";
import {
    PageContainer,
    PageHeader,
    SegmentedTabs,
    type SegmentedTabOption,
} from "./common";
import LlmChatSection from "./ai/LlmChatSection";
import KbFixBugSection from "./ai/KbFixBugSection";
import KbSolverSection from "./ai/KbSolverSection";

type AiMode = "llm" | "kb_fix_bug" | "kb_solver";

const MODE_ICONS = {
    llm: Bot,
    kb_fix_bug: GraduationCap,
    kb_solver: Puzzle,
} as const;

export default function AiHelperPage() {
    const { t } = useTranslation();
    const [mode, setMode] = useState<AiMode>("llm");

    const modeOptions = useMemo(
        () => [
            {
                id: "llm" as const,
                title: t("ai.modes.llm.title"),
                shortDesc: t("ai.modes.llm.shortDesc"),
                fullDesc: t("ai.modes.llm.fullDesc"),
                iconBg: "bg-primary/10 text-primary",
                icon: MODE_ICONS.llm,
            },
            {
                id: "kb_fix_bug" as const,
                title: t("ai.modes.kb_fix_bug.title"),
                shortDesc: t("ai.modes.kb_fix_bug.shortDesc"),
                fullDesc: t("ai.modes.kb_fix_bug.fullDesc"),
                iconBg: "bg-info/15 text-info",
                icon: MODE_ICONS.kb_fix_bug,
            },
            {
                id: "kb_solver" as const,
                title: t("ai.modes.kb_solver.title"),
                shortDesc: t("ai.modes.kb_solver.shortDesc"),
                fullDesc: t("ai.modes.kb_solver.fullDesc"),
                iconBg: "bg-warning/15 text-warning",
                icon: MODE_ICONS.kb_solver,
            },
        ],
        [t],
    );

    const activeOption =
        modeOptions.find((item) => item.id === mode) ?? modeOptions[0];
    const ActiveIcon = activeOption.icon;

    const modeTabOptions: SegmentedTabOption<AiMode>[] = modeOptions.map(
        (option) => {
            const Icon = option.icon;
            return {
                value: option.id,
                label: option.title,
                description: option.shortDesc,
                icon: <Icon className="h-4 w-4" />,
                iconClassName: option.iconBg,
            };
        },
    );

    return (
        <PageContainer fillHeight>
            <PageHeader
                title={t("ai.title")}
                description={activeOption.fullDesc}
                icon={<ActiveIcon className="h-5 w-5" />}
            />

            {/* Mode Switcher */}
            <SegmentedTabs
                variant="card"
                options={modeTabOptions}
                value={mode}
                onChange={setMode}
                ariaLabel={t("ai.modeSwitcherLabel")}
            />

            {/* Main Content Area */}
            <div className="flex min-h-0 flex-1 flex-col">
                {mode === "llm" && <LlmChatSection key="llm" />}
                {mode === "kb_fix_bug" && <KbFixBugSection key="kb_fix_bug" />}
                {mode === "kb_solver" && <KbSolverSection key="kb_solver" />}
            </div>
        </PageContainer>
    );
}
