"use client";

import { useState } from "react";
import { useTranslation } from "react-i18next";
import {
    AlertCircle,
    BookOpen,
    Check,
    Code2,
    Copy,
    ExternalLink,
    Tag,
} from "lucide-react";
import { Button } from "../components/ui/button";
import { Badge } from "../components/ui/badge";
import { AppDialog, CodeBlock, DifficultyBadge } from "./common";
import type { Problem } from "../lib/types";

export interface ProblemDetailModalProps {
    problem: Problem;
    onClose: () => void;
}

export default function ProblemDetailModal({
    problem,
    onClose,
}: ProblemDetailModalProps) {
    const { t } = useTranslation();
    const [copiedCode, setCopiedCode] = useState(false);
    const [showSolution, setShowSolution] = useState(false);
    const [showConfirmation, setShowConfirmation] = useState(false);

    const copyCode = () => {
        if (problem.solutionCode) {
            navigator.clipboard.writeText(problem.solutionCode);
            setCopiedCode(true);
            setTimeout(() => setCopiedCode(false), 2000);
        }
    };

    const handleViewSolution = () => {
        setShowConfirmation(true);
    };

    const confirmViewSolution = () => {
        setShowSolution(true);
        setShowConfirmation(false);
    };

    return (
        <>
            <AppDialog
                open={true}
                onOpenChange={(open) => {
                    if (!open) onClose();
                }}
                size="4xl"
                icon={<BookOpen className="h-5 w-5" aria-hidden="true" />}
                title={problem.title}
                description={t("problemDetail.description")}
                footer={
                    <div className="flex w-full flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex flex-wrap gap-2">
                            {problem.link && (
                                <Button
                                    type="button"
                                    variant="brand"
                                    onClick={() =>
                                        window.open(
                                            problem.link,
                                            "_blank",
                                            "noopener,noreferrer"
                                        )
                                    }
                                    className="gap-2"
                                >
                                    <ExternalLink
                                        className="h-4 w-4"
                                        aria-hidden="true"
                                    />
                                    <span>{t("problemDetail.openLink")}</span>
                                </Button>
                            )}
                            {problem.solutionCode && showSolution && (
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={copyCode}
                                    className="gap-2"
                                >
                                    {copiedCode ? (
                                        <>
                                            <Check
                                                className="h-4 w-4 text-success"
                                                aria-hidden="true"
                                            />
                                            <span>{t("common.copied")}</span>
                                        </>
                                    ) : (
                                        <>
                                            <Copy
                                                className="h-4 w-4"
                                                aria-hidden="true"
                                            />
                                            <span>{t("common.copyCode")}</span>
                                        </>
                                    )}
                                </Button>
                            )}
                        </div>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={onClose}
                        >
                            {t("common.close")}
                        </Button>
                    </div>
                }
            >
                <div className="space-y-6">
                    {/* Metadata badges */}
                    <div className="flex flex-wrap items-center gap-2">
                        <DifficultyBadge
                            difficulty={
                                problem.difficulty != null
                                    ? String(problem.difficulty)
                                    : null
                            }
                        />
                        <Badge variant="neutral">{problem.source}</Badge>
                    </div>

                    {/* Description */}
                    <section className="space-y-2">
                        <h3 className="text-sm font-bold text-foreground">
                            {t("problemDetail.statement")}
                        </h3>
                        <div className="rounded-xl border border-border bg-surface-subtle/60 p-4">
                            <p className="whitespace-pre-wrap text-sm leading-relaxed text-foreground/90">
                                {problem.description?.trim() ||
                                    t("problemDetail.noDescription")}
                            </p>
                        </div>
                    </section>

                    {/* Solution Code */}
                    {problem.solutionCode && (
                        <section className="space-y-2.5">
                            <div className="flex items-center gap-2">
                                <Code2
                                    className="h-4 w-4 text-primary"
                                    aria-hidden="true"
                                />
                                <h3 className="text-sm font-bold text-foreground">
                                    {t("problemDetail.solutionCode")}
                                </h3>
                            </div>
                            {!showSolution ? (
                                <div className="flex min-h-28 flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-border bg-surface-subtle p-6 text-center">
                                    <p className="max-w-md text-sm text-muted-foreground">
                                        {t("problemDetail.solutionSpoilerHint")}
                                    </p>
                                    <Button
                                        type="button"
                                        variant="brand"
                                        onClick={handleViewSolution}
                                    >
                                        {t("problemDetail.viewSolution")}
                                    </Button>
                                </div>
                            ) : (
                                <CodeBlock
                                    code={problem.solutionCode}
                                    title={t("problemDetail.solutionCode")}
                                    copyable
                                />
                            )}
                        </section>
                    )}

                    {/* Topics */}
                    {problem.topics.length > 0 && (
                        <section className="space-y-2.5">
                            <div className="flex items-center gap-2">
                                <Tag
                                    className="h-4 w-4 text-primary"
                                    aria-hidden="true"
                                />
                                <h3 className="text-sm font-bold text-foreground">
                                    {t("problemDetail.topics")}
                                </h3>
                            </div>
                            <div className="flex flex-wrap gap-2">
                                {problem.topics.map((topic) => (
                                    <Badge key={topic.id} variant="info">
                                        {topic.name}
                                    </Badge>
                                ))}
                            </div>
                        </section>
                    )}
                </div>
            </AppDialog>

            {/* Confirmation Dialog */}
            <AppDialog
                open={showConfirmation}
                onOpenChange={setShowConfirmation}
                size="sm"
                icon={<AlertCircle className="h-5 w-5" aria-hidden="true" />}
                title={t("problemDetail.confirmSolutionTitle")}
                footer={
                    <>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setShowConfirmation(false)}
                        >
                            {t("common.cancel")}
                        </Button>
                        <Button
                            type="button"
                            variant="brand"
                            onClick={confirmViewSolution}
                        >
                            {t("problemDetail.viewSolution")}
                        </Button>
                    </>
                }
            >
                <p className="text-sm leading-relaxed text-muted-foreground">
                    {t("problemDetail.confirmSolutionDesc")}
                </p>
            </AppDialog>
        </>
    );
}
