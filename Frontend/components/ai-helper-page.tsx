"use client";

import { useState } from "react";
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

const MODE_OPTIONS: {
    id: AiMode;
    title: string;
    shortDesc: string;
    fullDesc: string;
    iconBg: string;
    icon: typeof Bot;
}[] = [
    {
        id: "llm",
        title: "Hỏi đáp AI (LLM)",
        shortDesc: "Trò chuyện & kiểm tra cú pháp",
        fullDesc:
            "Trợ lý AI hỗ trợ kiểm tra cú pháp và giải đáp thắc mắc về bài toán lập trình.",
        iconBg: "bg-primary/10 text-primary",
        icon: Bot,
    },
    {
        id: "kb_fix_bug",
        title: "Sửa lỗi mã nguồn C++",
        shortDesc: "Phân tích lỗi từ Cơ sở tri thức",
        fullDesc:
            "Hệ thống chuyên gia phân tích, phát hiện và gợi ý sửa lỗi cú pháp mã nguồn C/C++.",
        iconBg: "bg-info/15 text-info",
        icon: GraduationCap,
    },
    {
        id: "kb_solver",
        title: "Học giải thuật (Cơ sở tri thức)",
        shortDesc: "Hướng dẫn & tự luyện quy trình",
        fullDesc:
            "Hệ thống suy luận hướng dẫn và tự luyện xây dựng quy trình giải thuật từ dữ liệu đầu vào đến mục tiêu.",
        iconBg: "bg-warning/15 text-warning",
        icon: Puzzle,
    },
];

export default function AiHelperPage() {
    const [mode, setMode] = useState<AiMode>("llm");

    const activeOption =
        MODE_OPTIONS.find((item) => item.id === mode) ?? MODE_OPTIONS[0];
    const ActiveIcon = activeOption.icon;

    const modeTabOptions: SegmentedTabOption<AiMode>[] = MODE_OPTIONS.map(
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
                title="Trợ lý AI"
                description={activeOption.fullDesc}
                icon={<ActiveIcon className="h-5 w-5" />}
            />

            {/* Mode Switcher */}
            <SegmentedTabs
                variant="card"
                options={modeTabOptions}
                value={mode}
                onChange={setMode}
                ariaLabel="Chọn chế độ trợ lý AI"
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
