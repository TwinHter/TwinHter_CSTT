"use client";

import type * as React from "react";
import { useState, useMemo } from "react";
import { useTranslation } from "react-i18next";
import {
    Puzzle,
    RotateCcw,
    Loader2,
    CheckCircle2,
    XCircle,
    Plus,
    Trash2,
    Search,
    X,
    AlertTriangle,
} from "lucide-react";
import { Button } from "../ui/button";
import { Badge } from "../ui/badge";
import { IconInput } from "../common/icon-input";
import { StateMessage } from "../common/state-message";
import type { Step, SolverData } from "../../lib/types";
import type { ParsedSolverAnalysis } from "../../lib/ai-types";

interface SolverModePracticeProps {
    kbData: SolverData | undefined;
    userPipeline: Step[];
    setUserPipeline: React.Dispatch<React.SetStateAction<Step[]>>;
    aiResult: ParsedSolverAnalysis | undefined;
    isAnalyzing: boolean;
    onValidate: () => void;
    onReset: () => void;
}

export default function SolverModePractice({
    kbData,
    userPipeline,
    setUserPipeline,
    aiResult,
    isAnalyzing,
    onValidate,
    onReset,
}: SolverModePracticeProps) {
    const { t } = useTranslation();
    const [stepSearchTerm, setStepSearchTerm] = useState("");

    const isSuccess = aiResult?.status === "Success";
    const isError = aiResult?.status === "Error";
    const isFailed = aiResult?.status === "SystemFailed";

    const filteredSteps = useMemo(() => {
        if (!kbData) return [];
        if (!stepSearchTerm.trim()) return kbData.steps;
        const lowerTerm = stepSearchTerm.trim().toLowerCase();
        return kbData.steps.filter(
            (s) =>
                s.label.toLowerCase().includes(lowerTerm) ||
                s.id.toLowerCase().includes(lowerTerm),
        );
    }, [kbData, stepSearchTerm]);

    const handleResetWorkspace = () => {
        setUserPipeline([]);
        onReset();
    };

    return (
        <div className="flex min-h-0 flex-1 flex-col gap-4 p-4 sm:p-5 lg:flex-row">
            {/* LEFT: WORKSPACE */}
            <div className="flex min-h-[280px] min-w-0 flex-1 flex-col">
                {/* TOOLBAR */}
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
                    <h3 className="flex items-center gap-2 text-base font-bold tracking-tight text-foreground">
                        <Puzzle className="h-5 w-5 text-warning" />
                        {t("ai.kbSolver.practice.yourSteps")}
                    </h3>
                    <div className="flex items-center gap-2">
                        <Button
                            type="button"
                            size="sm"
                            variant="ghost"
                            onClick={handleResetWorkspace}
                            disabled={userPipeline.length === 0 && !aiResult}
                            className="text-muted-foreground hover:text-foreground"
                        >
                            <RotateCcw className="h-4 w-4" />
                            {t("ai.kbSolver.practice.resetButton")}
                        </Button>
                        <Button
                            type="button"
                            size="sm"
                            variant={isError ? "destructive" : "default"}
                            onClick={onValidate}
                            disabled={isAnalyzing || userPipeline.length === 0}
                            className={
                                isSuccess
                                    ? "bg-success text-success-foreground hover:bg-success/90"
                                    : isFailed
                                      ? "bg-warning text-warning-foreground hover:bg-warning/90"
                                      : undefined
                            }
                        >
                            {isAnalyzing ? (
                                <>
                                    <Loader2 className="h-4 w-4 animate-spin" />
                                    {t("ai.kbSolver.practice.checking")}
                                </>
                            ) : isSuccess ? (
                                <>
                                    <CheckCircle2 className="h-4 w-4" />
                                    {t("ai.kbSolver.practice.correctTitle")}
                                </>
                            ) : isError ? (
                                <>
                                    <XCircle className="h-4 w-4" />
                                    {t("ai.kbSolver.practice.incorrectTitle")}
                                </>
                            ) : isFailed ? (
                                <>
                                    <AlertTriangle className="h-4 w-4" />
                                    {t("errors.network.serverError")}
                                </>
                            ) : (
                                t("ai.kbSolver.practice.checkButton")
                            )}
                        </Button>
                    </div>
                </div>

                {/* ALERT BOX */}
                {aiResult && aiResult.type === 2 && (
                    <div
                        role={isError || isFailed ? "alert" : "status"}
                        className={`mb-4 flex items-start gap-3 rounded-xl border p-3.5 text-sm shadow-sm ${
                            isSuccess
                                ? "border-success/30 bg-success/15 text-success"
                                : isError
                                  ? "border-destructive/30 bg-destructive/10 text-destructive"
                                  : "border-warning/30 bg-warning/15 text-warning"
                        }`}
                    >
                        {isSuccess ? (
                            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
                        ) : isError ? (
                            <XCircle className="mt-0.5 h-5 w-5 shrink-0" />
                        ) : (
                            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
                        )}
                        <div className="min-w-0">
                            <p className="font-bold">
                                {isSuccess
                                    ? t("ai.kbSolver.practice.correctTitle")
                                    : isError
                                      ? t("ai.kbSolver.practice.incorrectTitle")
                                      : t("errors.network.serverError")}
                            </p>
                            <p className="mt-0.5 text-xs leading-relaxed text-foreground">
                                {isSuccess
                                    ? t("ai.kbSolver.guide.goalReached")
                                    : aiResult?.error ||
                                      t("errors.network.unknownError")}
                            </p>
                        </div>
                    </div>
                )}

                {/* PIPELINE DROP ZONE */}
                <div
                    className={`min-h-[220px] flex-1 space-y-2 overflow-y-auto rounded-xl border-2 p-4 transition-colors ${
                        isSuccess
                            ? "border-solid border-success/40 bg-success/5"
                            : isError
                              ? "border-dashed border-destructive/40 bg-destructive/5"
                              : "border-dashed border-border bg-surface-subtle/50"
                    }`}
                >
                    {userPipeline.length === 0 ? (
                        <div className="flex h-full items-center justify-center">
                            <StateMessage
                                variant="empty"
                                compact
                                icon={<Plus className="h-5 w-5" />}
                                title={t("ai.kbSolver.practice.emptySelected")}
                                description={t("ai.kbSolver.practice.subtitle")}
                                className="border-none bg-transparent"
                            />
                        </div>
                    ) : (
                        userPipeline.map((step, idx) => (
                            <div
                                key={`${step.id}-${idx}`}
                                className="group flex items-center gap-3 rounded-lg border border-border bg-card p-3 shadow-sm transition-all hover:border-primary/40"
                            >
                                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-surface-subtle text-xs font-bold text-muted-foreground">
                                    {idx + 1}
                                </span>
                                <div className="min-w-0 flex-1">
                                    <p className="truncate text-sm font-medium text-foreground">
                                        {step.label}
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setUserPipeline((prev) =>
                                            prev.filter((_, i) => i !== idx),
                                        );
                                        if (!isSuccess) onReset();
                                    }}
                                    aria-label={`${t("common.delete")} ${step.label}`}
                                    title={t("common.delete")}
                                    className="shrink-0 rounded-md p-1.5 text-muted-foreground opacity-100 transition-all hover:bg-destructive/10 hover:text-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:opacity-75 sm:group-hover:opacity-100 sm:focus-within:opacity-100"
                                >
                                    <Trash2 className="h-4 w-4" />
                                </button>
                            </div>
                        ))
                    )}
                </div>
            </div>

            {/* RIGHT: STEPS LIBRARY */}
            <div className="flex max-h-[420px] w-full shrink-0 flex-col overflow-hidden rounded-xl border border-border bg-card shadow-sm lg:max-h-none lg:w-80">
                {/* Header & Search */}
                <div className="border-b border-border bg-surface-subtle/60 p-3">
                    <div className="mb-2.5 flex items-center justify-between gap-2">
                        <h4 className="text-sm font-bold tracking-tight text-foreground">
                            {t("ai.kbSolver.practice.availableSteps")}
                        </h4>
                        <Badge variant="neutral" className="font-mono">
                            {filteredSteps.length}
                        </Badge>
                    </div>
                    <IconInput
                        type="text"
                        placeholder={t("common.search")}
                        aria-label={t("common.search")}
                        value={stepSearchTerm}
                        onChange={(e) => setStepSearchTerm(e.target.value)}
                        leftIcon={<Search className="h-3.5 w-3.5" />}
                        rightElement={
                            stepSearchTerm ? (
                                <button
                                    type="button"
                                    onClick={() => setStepSearchTerm("")}
                                    aria-label={t("common.close")}
                                    className="rounded p-0.5 text-muted-foreground hover:bg-accent hover:text-foreground"
                                >
                                    <X className="h-3.5 w-3.5" />
                                </button>
                            ) : undefined
                        }
                        className="h-8 text-xs"
                    />
                </div>

                {/* List Steps */}
                <div className="min-h-0 flex-1 space-y-2 overflow-y-auto bg-surface-subtle/30 p-2.5">
                    {filteredSteps.length > 0 ? (
                        filteredSteps.map((step) => (
                            <button
                                type="button"
                                key={step.id}
                                title={t("ai.kbSolver.practice.addStep")}
                                onClick={() => {
                                    setUserPipeline((prev) => [...prev, step]);
                                    if (aiResult?.status !== "Success") {
                                        onReset();
                                    }
                                }}
                                className="group w-full rounded-lg border border-border bg-card p-3 text-left shadow-sm transition-all hover:border-primary/40 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                                <div className="flex items-start justify-between gap-2">
                                    <span className="mb-1 block text-xs font-semibold text-card-foreground transition-colors group-hover:text-primary">
                                        {step.label}
                                    </span>
                                    <Plus className="h-3.5 w-3.5 shrink-0 text-muted-foreground opacity-100 transition-opacity group-hover:text-primary sm:opacity-75 sm:group-hover:opacity-100" />
                                </div>
                                <span className="inline-block rounded bg-surface-subtle px-1.5 py-0.5 font-mono text-[11px] text-muted-foreground">
                                    {step.id}
                                </span>
                            </button>
                        ))
                    ) : (
                        <StateMessage
                            variant="empty"
                            compact
                            title={t("common.noResults")}
                            description={t("problems.emptyFilteredDesc")}
                            actionLabel={
                                stepSearchTerm
                                    ? t("common.clearFilters")
                                    : undefined
                            }
                            onAction={
                                stepSearchTerm
                                    ? () => setStepSearchTerm("")
                                    : undefined
                            }
                            className="border-none bg-transparent py-6"
                        />
                    )}
                </div>
            </div>
        </div>
    );
}
