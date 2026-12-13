"use client";

import { useState } from "react";
import { useTranslation } from "react-i18next";
import { X, Plus, CheckCircle2, Circle } from "lucide-react";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { ProgressBar, StateMessage } from "./common";
import {
    useChecklist,
    useUpdateChecklistItem,
    useAddChecklistItem,
} from "../hooks/useChecklist";
import type { ChecklistItem } from "../lib/types";

interface ChecklistPanelProps {
    onClose: () => void;
}

export default function ChecklistPanel({ onClose }: ChecklistPanelProps) {
    const { t } = useTranslation();
    const {
        data: checkListItems,
        isLoading,
        isError,
        refetch,
    } = useChecklist();
    const { mutate: updateItem, isPending: isUpdating } =
        useUpdateChecklistItem();
    const { mutate: addItem, isPending: isAdding } = useAddChecklistItem();
    const [newItem, setNewItem] = useState<string>("");

    const items = checkListItems ?? [];
    const totalCount = items.length;
    const completedCount = items.filter(
        (item) => item.status === "Completed",
    ).length;
    const completionPercent =
        totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

    const toggleItem = (item: ChecklistItem) => {
        const newStatus =
            item.status === "Completed" ? "NotCompleted" : "Completed";
        updateItem({
            id: item.id,
            status: newStatus,
        });
    };

    const handleAddItem = () => {
        const trimmed = newItem.trim();
        if (!trimmed || isAdding) return;
        addItem({ description: trimmed });
        setNewItem("");
    };

    return (
        <div className="flex h-full flex-col overflow-hidden rounded-xl border border-border bg-card text-card-foreground shadow-sm">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-border bg-card px-4 py-3.5">
                <h3 className="text-base font-bold tracking-tight text-foreground">
                    {t("checklist.title")}
                </h3>
                <button
                    type="button"
                    onClick={onClose}
                    aria-label={t("common.close")}
                    className="rounded-md p-1 text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                    <X className="h-4 w-4" />
                </button>
            </div>

            {isLoading ? (
                <div className="flex flex-1 items-center justify-center p-4">
                    <StateMessage
                        variant="loading"
                        compact
                        title={t("checklist.loadingTitle")}
                        className="w-full"
                    />
                </div>
            ) : isError ? (
                <div className="flex flex-1 items-center justify-center p-4">
                    <StateMessage
                        variant="error"
                        compact
                        title={t("checklist.errorTitle")}
                        description={t("checklist.errorDesc")}
                        actionLabel={t("common.retry")}
                        onAction={() => {
                            void refetch();
                        }}
                        className="w-full"
                    />
                </div>
            ) : (
                <>
                    {/* Progress */}
                    <div className="border-b border-border bg-surface-subtle/60 p-4">
                        <ProgressBar
                            value={completionPercent}
                            label={t("common.progress")}
                            showPercent
                            size="sm"
                            variant={
                                completionPercent === 100
                                    ? "success"
                                    : "primary"
                            }
                        />
                        <p className="mt-1.5 text-xs text-muted-foreground">
                            {t("checklist.completedCount", {
                                completed: completedCount,
                                total: totalCount,
                            })}
                        </p>
                    </div>

                    {/* Checklist items */}
                    <div className="min-h-0 flex-1 space-y-1.5 overflow-y-auto p-3">
                        {items.length > 0 ? (
                            items.map((item) => {
                                const isCompleted = item.status === "Completed";
                                return (
                                    <div
                                        key={item.id}
                                        className="group flex items-center gap-3 rounded-lg p-2 transition-colors hover:bg-accent/60"
                                    >
                                        <button
                                            type="button"
                                            disabled={isUpdating}
                                            onClick={() => toggleItem(item)}
                                            aria-label={t(
                                                "checklist.toggleComplete",
                                            )}
                                            className="shrink-0 rounded-full text-muted-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
                                        >
                                            {isCompleted ? (
                                                <CheckCircle2 className="h-5 w-5 text-success" />
                                            ) : (
                                                <Circle className="h-5 w-5" />
                                            )}
                                        </button>
                                        <span
                                            className={`min-w-0 flex-1 break-words text-sm transition-colors ${
                                                isCompleted
                                                    ? "text-muted-foreground line-through"
                                                    : "text-foreground"
                                            }`}
                                        >
                                            {item.description ||
                                                item.problem?.title}
                                        </span>
                                    </div>
                                );
                            })
                        ) : (
                            <StateMessage
                                variant="empty"
                                compact
                                title={t("checklist.emptyTitle")}
                                description={t("checklist.emptyDesc")}
                            />
                        )}
                    </div>

                    {/* Input */}
                    <div className="border-t border-border bg-card p-3">
                        <div className="flex gap-2">
                            <Input
                                placeholder={t(
                                    "checklist.addModal.notePlaceholder",
                                )}
                                aria-label={t("checklist.addNew")}
                                value={newItem}
                                onChange={(e) => setNewItem(e.target.value)}
                                onKeyDown={(e) => {
                                    if (e.key === "Enter") {
                                        e.preventDefault();
                                        handleAddItem();
                                    }
                                }}
                                disabled={isAdding}
                                className="text-sm"
                            />
                            <Button
                                type="button"
                                onClick={handleAddItem}
                                disabled={isAdding || !newItem.trim()}
                                size="sm"
                                aria-label={t("checklist.addNew")}
                                className="shrink-0 px-3"
                            >
                                <Plus className="h-4 w-4" />
                            </Button>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}
