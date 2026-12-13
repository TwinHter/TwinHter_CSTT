"use client";

import { useTranslation } from "react-i18next";
import { ArrowRight } from "lucide-react";
import type { Problem } from "../lib/types";
import { Card, CardTitle } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { DifficultyBadge } from "../components/common/difficulty-badge";

interface ProblemCardProps {
    problem: Problem;
    onClick: () => void;
}

export default function ProblemCard({ problem, onClick }: ProblemCardProps) {
    const { t } = useTranslation();

    const formatSourceLabel = (source: string): string => {
        if (source === "Leetcode") return "LeetCode";
        if (source === "Other") return t("problems.sourceOther");
        return source;
    };

    return (
        <Card
            role="button"
            tabIndex={0}
            onClick={onClick}
            onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onClick();
                }
            }}
            className="group relative cursor-pointer p-4 transition-all hover:border-primary/40 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 sm:p-5"
        >
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                {/* Left side: title + metadata badges + topics */}
                <div className="min-w-0 flex-1 space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                        <CardTitle className="text-base font-bold text-card-foreground transition-colors group-hover:text-primary sm:text-lg">
                            {problem.title}
                        </CardTitle>

                        <DifficultyBadge
                            difficulty={
                                problem.difficulty != null
                                    ? String(problem.difficulty)
                                    : null
                            }
                        />

                        <Badge variant="neutral">
                            {formatSourceLabel(problem.source)}
                        </Badge>
                    </div>

                    {problem.topics.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                            {problem.topics.map((topic) => (
                                <Badge key={topic.id} variant="info">
                                    {topic.name}
                                </Badge>
                            ))}
                        </div>
                    )}
                </div>

                {/* Right side action: always accessible on touch & keyboard */}
                <div className="flex shrink-0 items-center justify-end opacity-100 transition-opacity sm:opacity-75 sm:group-hover:opacity-100 sm:focus-within:opacity-100">
                    <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        tabIndex={-1}
                        onClick={(e) => {
                            e.stopPropagation();
                            onClick();
                        }}
                        className="text-primary hover:bg-primary/10 hover:text-primary"
                    >
                        {t("problems.viewDetail")}
                        <ArrowRight className="h-4 w-4" />
                    </Button>
                </div>
            </div>
        </Card>
    );
}
