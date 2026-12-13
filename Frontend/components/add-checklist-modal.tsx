"use client";

import { useState } from "react";
import { useTranslation } from "react-i18next";
import { BookOpen, CheckSquare, PenLine, Plus, Search } from "lucide-react";
import { Button } from "../components/ui/button";
import { Badge } from "../components/ui/badge";
import {
    AppDialog,
    DifficultyBadge,
    FormField,
    IconInput,
    StateMessage,
} from "./common";
import type { Problem } from "../lib/types";
import { useProblems } from "../hooks/useProblems";
import { useAddChecklistItem } from "../hooks/useChecklist";
import { cn } from "../lib/utils";

export interface AddChecklistModalProps {
    isOpen: boolean;
    onClose: () => void;
}

export default function AddChecklistModal({
    isOpen,
    onClose,
}: AddChecklistModalProps) {
    const { t } = useTranslation();
    const [mode, setMode] = useState<"raw" | "problem">("raw");
    const [rawText, setRawText] = useState("");
    const [searchQuery, setSearchQuery] = useState("");
    const { data: problems, isLoading } = useProblems();
    const addChecklist = useAddChecklistItem();

    const filteredProblems = (problems || []).filter((p: Problem) =>
        p.title.toLowerCase().includes(searchQuery.trim().toLowerCase())
    );

    const handleClose = () => {
        setRawText("");
        setSearchQuery("");
        setMode("raw");
        onClose();
    };

    const handleAddRaw = () => {
        if (!rawText.trim() || addChecklist.isPending) return;
        addChecklist.mutate({
            description: rawText.trim(),
        });
        handleClose();
    };

    const handleAddProblem = (problem: Problem) => {
        if (addChecklist.isPending) return;
        addChecklist.mutate({
            problemId: problem.id,
        });
        handleClose();
    };

    return (
        <AppDialog
            open={isOpen}
            onOpenChange={(open) => {
                if (!open) handleClose();
            }}
            size="lg"
            icon={<CheckSquare className="h-5 w-5" aria-hidden="true" />}
            title={t("checklist.addModal.title")}
            description={t("checklist.addModal.desc")}
            footer={
                <>
                    <Button
                        type="button"
                        variant="outline"
                        onClick={handleClose}
                    >
                        {t("common.cancel")}
                    </Button>
                    {mode === "raw" && (
                        <Button
                            type="button"
                            variant="brand"
                            onClick={handleAddRaw}
                            disabled={!rawText.trim() || addChecklist.isPending}
                            className="gap-2"
                        >
                            <Plus className="h-4 w-4" aria-hidden="true" />
                            <span>
                                {addChecklist.isPending
                                    ? t("checklist.addModal.submitting")
                                    : t("checklist.addModal.submit")}
                            </span>
                        </Button>
                    )}
                </>
            }
        >
            <div className="space-y-5">
                {/* Mode Selection */}
                <div
                    role="tablist"
                    aria-label={t("checklist.addModal.title")}
                    className="grid grid-cols-2 rounded-lg bg-surface-subtle p-1"
                >
                    <button
                        type="button"
                        role="tab"
                        aria-selected={mode === "raw"}
                        onClick={() => setMode("raw")}
                        className={cn(
                            "flex items-center justify-center gap-2 rounded-md py-2 text-sm transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background",
                            mode === "raw"
                                ? "bg-card font-semibold text-foreground shadow-sm"
                                : "font-medium text-muted-foreground hover:text-foreground"
                        )}
                    >
                        <PenLine className="h-4 w-4" aria-hidden="true" />
                        <span>{t("checklist.addModal.tabManual")}</span>
                    </button>
                    <button
                        type="button"
                        role="tab"
                        aria-selected={mode === "problem"}
                        onClick={() => setMode("problem")}
                        className={cn(
                            "flex items-center justify-center gap-2 rounded-md py-2 text-sm transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background",
                            mode === "problem"
                                ? "bg-card font-semibold text-foreground shadow-sm"
                                : "font-medium text-muted-foreground hover:text-foreground"
                        )}
                    >
                        <BookOpen className="h-4 w-4" aria-hidden="true" />
                        <span>{t("checklist.addModal.tabFromProblems")}</span>
                    </button>
                </div>

                {/* Raw Text Mode */}
                {mode === "raw" && (
                    <FormField
                        htmlFor="checklist-raw-text"
                        label={t("checklist.addModal.noteLabel")}
                        className="space-y-2.5"
                    >
                        <textarea
                            id="checklist-raw-text"
                            placeholder={t("checklist.addModal.notePlaceholder")}
                            value={rawText}
                            onChange={(e) => setRawText(e.target.value)}
                            disabled={addChecklist.isPending}
                            className="min-h-32 w-full resize-none rounded-lg border border-input bg-background p-3.5 text-sm text-foreground placeholder:text-muted-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-50"
                        />
                    </FormField>
                )}

                {/* Problem Selection Mode */}
                {mode === "problem" && (
                    <div className="space-y-4">
                        <FormField
                            htmlFor="checklist-problem-search"
                            label={t("checklist.addModal.searchProblemLabel")}
                            className="space-y-2"
                        >
                            <IconInput
                                id="checklist-problem-search"
                                type="search"
                                placeholder={t(
                                    "checklist.addModal.searchProblemPlaceholder"
                                )}
                                leftIcon={
                                    <Search
                                        className="h-4 w-4"
                                        aria-hidden="true"
                                    />
                                }
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="h-10"
                            />
                        </FormField>

                        <div className="max-h-80 space-y-2.5 overflow-y-auto pr-1">
                            {isLoading ? (
                                <StateMessage
                                    variant="loading"
                                    compact
                                    title={t("problems.loadingTitle")}
                                />
                            ) : filteredProblems.length > 0 ? (
                                filteredProblems.map((problem: Problem) => (
                                    <button
                                        key={problem.id}
                                        type="button"
                                        disabled={addChecklist.isPending}
                                        onClick={() =>
                                            handleAddProblem(problem)
                                        }
                                        className="w-full rounded-xl border border-border bg-card p-3.5 text-left transition-all hover:border-primary/50 hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background disabled:opacity-50"
                                    >
                                        <div className="mb-1.5 flex items-start justify-between gap-2">
                                            <h3 className="min-w-0 truncate text-sm font-bold text-foreground">
                                                {problem.title}
                                            </h3>
                                            <div className="flex shrink-0 items-center gap-1.5">
                                                <DifficultyBadge
                                                    difficulty={
                                                        problem.difficulty !=
                                                        null
                                                            ? String(
                                                                  problem.difficulty
                                                              )
                                                            : null
                                                    }
                                                />
                                                <Badge variant="neutral">
                                                    {problem.source}
                                                </Badge>
                                            </div>
                                        </div>
                                        <p className="line-clamp-1 text-xs text-muted-foreground">
                                            {problem.description?.trim() ||
                                                t("problemDetail.noDescription")}
                                        </p>
                                    </button>
                                ))
                            ) : (
                                <StateMessage
                                    variant="empty"
                                    compact
                                    title={
                                        searchQuery
                                            ? t(
                                                  "checklist.addModal.noMatchingProblems"
                                              )
                                            : t(
                                                  "checklist.addModal.emptyProblems"
                                              )
                                    }
                                    description={
                                        searchQuery
                                            ? t("problems.emptyFilteredDesc")
                                            : t("checklist.addModal.desc")
                                    }
                                    actionLabel={
                                        searchQuery
                                            ? t("common.clearFilters")
                                            : undefined
                                    }
                                    onAction={
                                        searchQuery
                                            ? () => setSearchQuery("")
                                            : undefined
                                    }
                                />
                            )}
                        </div>
                    </div>
                )}
            </div>
        </AppDialog>
    );
}
