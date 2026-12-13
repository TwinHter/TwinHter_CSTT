"use client";

import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import {
    ArrowLeft,
    Check,
    ChevronRight,
    Clock,
    Copy,
    History,
    Search,
    Trash2,
} from "lucide-react";
import { Button } from "../components/ui/button";
import { Badge } from "../components/ui/badge";
import { AppDialog } from "../components/common/app-dialog";
import { IconInput } from "../components/common/icon-input";
import { StateMessage } from "../components/common/state-message";
import type { SearchHistory } from "../lib/types";

export interface SearchHistoryModalProps {
    onClose: () => void;
    history: SearchHistory[];
    onDeleteHistory: (id: number) => void;
}

export default function SearchHistoryModal({
    onClose,
    history,
    onDeleteHistory,
}: SearchHistoryModalProps) {
    const { t, i18n } = useTranslation();
    const [copied, setCopied] = useState<number | null>(null);
    const [selectedItem, setSelectedItem] = useState<SearchHistory | null>(
        null
    );
    const [searchQuery, setSearchQuery] = useState("");

    const formatEngineLabel = (engineUsed?: string) => {
        if (!engineUsed) return t("history.engineGemini");
        if (engineUsed === "KnowledgeBase") return t("history.engineKb");
        return engineUsed;
    };

    const filteredHistory = useMemo(() => {
        const keyword = searchQuery.trim().toLowerCase();
        if (!keyword) return history;
        return history.filter(
            (item) =>
                item.userInput.toLowerCase().includes(keyword) ||
                item.engineResponse.toLowerCase().includes(keyword) ||
                (item.engineUsed ?? "").toLowerCase().includes(keyword)
        );
    }, [history, searchQuery]);

    const deleteItem = (id: number) => {
        onDeleteHistory(id);
        if (selectedItem?.id === id) {
            setSelectedItem(null);
        }
    };

    const copyResponse = (id: number, response: string) => {
        navigator.clipboard.writeText(response);
        setCopied(id);
        setTimeout(() => setCopied(null), 2000);
    };

    const formatDate = (date: string) => {
        const now = new Date();
        const inputDate = new Date(date);
        const diffMs = now.getTime() - inputDate.getTime();

        if (diffMs < 60000) {
            if (diffMs < 1000) return t("history.justNow");
            return t("history.secondsAgo", {
                count: Math.floor(diffMs / 1000),
            });
        }

        const diffMins = Math.floor(diffMs / 60000);
        if (diffMins < 60) {
            return t("history.minutesAgo", { count: diffMins });
        }

        const diffHours = Math.floor(diffMs / 3600000);
        if (diffHours < 24) {
            return t("history.hoursAgo", { count: diffHours });
        }

        const diffDays = Math.floor(diffMs / 86400000);
        if (diffDays < 7) {
            return t("history.daysAgo", { count: diffDays });
        }

        return inputDate.toLocaleDateString(
            i18n.language === "vi" ? "vi-VN" : "en-US",
            {
                hour: "2-digit",
                minute: "2-digit",
                day: "2-digit",
                month: "2-digit",
                year: "numeric",
            }
        );
    };

    const truncateText = (text: string, maxLength: number) => {
        if (!text) return "";
        return text.length > maxLength
            ? `${text.substring(0, maxLength)}...`
            : text;
    };

    if (selectedItem) {
        return (
            <AppDialog
                open={true}
                onOpenChange={(open) => {
                    if (!open) onClose();
                }}
                size="2xl"
                icon={<Search className="h-5 w-5" aria-hidden="true" />}
                title={t("history.detailTitle")}
                description={t("history.askedAt", {
                    time: formatDate(selectedItem.searchDate),
                })}
                footer={
                    <div className="flex w-full flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-between">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() =>
                                copyResponse(
                                    selectedItem.id,
                                    selectedItem.engineResponse
                                )
                            }
                            className="gap-2"
                        >
                            {copied === selectedItem.id ? (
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
                                    <span>{t("common.copy")}</span>
                                </>
                            )}
                        </Button>
                        <div className="flex flex-wrap justify-end gap-2">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setSelectedItem(null)}
                                className="gap-2"
                            >
                                <ArrowLeft
                                    className="h-4 w-4"
                                    aria-hidden="true"
                                />
                                <span>{t("history.backToList")}</span>
                            </Button>
                            <Button
                                type="button"
                                variant="default"
                                onClick={onClose}
                            >
                                {t("common.close")}
                            </Button>
                        </div>
                    </div>
                }
            >
                <div className="space-y-5">
                    {/* Question */}
                    <section className="space-y-2">
                        <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                            {t("history.inputLabel")}
                        </h3>
                        <div className="rounded-xl border border-border bg-surface-subtle p-4">
                            <p className="whitespace-pre-wrap text-sm font-medium leading-relaxed text-foreground">
                                {selectedItem.userInput}
                            </p>
                        </div>
                    </section>

                    {/* Response */}
                    <section className="space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                            <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                                {t("history.responseLabel")}
                            </h3>
                            <Badge
                                variant={
                                    selectedItem.engineUsed === "Gemini"
                                        ? "info"
                                        : "secondary"
                                }
                            >
                                {formatEngineLabel(selectedItem.engineUsed)}
                            </Badge>
                        </div>
                        <div className="rounded-xl border border-border bg-card p-4 shadow-sm">
                            <p className="whitespace-pre-wrap text-sm leading-relaxed text-foreground/90">
                                {selectedItem.engineResponse}
                            </p>
                        </div>
                    </section>

                    {/* Timestamp */}
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                        <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>
                            {t("history.askedAt", {
                                time: formatDate(selectedItem.searchDate),
                            })}
                        </span>
                    </div>
                </div>
            </AppDialog>
        );
    }

    return (
        <AppDialog
            open={true}
            onOpenChange={(open) => {
                if (!open) onClose();
            }}
            size="2xl"
            icon={<History className="h-5 w-5" aria-hidden="true" />}
            title={t("history.title")}
            description={t("history.description")}
            footer={
                <div className="flex w-full items-center justify-between gap-3">
                    <span className="text-xs text-muted-foreground">
                        {filteredHistory.length === history.length
                            ? t("history.itemCount", { count: history.length })
                            : `${filteredHistory.length} / ${t("history.itemCount", { count: history.length })}`}
                    </span>
                    <Button type="button" variant="outline" onClick={onClose}>
                        {t("common.close")}
                    </Button>
                </div>
            }
        >
            <div className="space-y-4">
                {history.length > 0 && (
                    <IconInput
                        type="search"
                        aria-label={t("history.searchPlaceholder")}
                        placeholder={t("history.searchPlaceholder")}
                        leftIcon={
                            <Search className="h-4 w-4" aria-hidden="true" />
                        }
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="h-10"
                    />
                )}

                {history.length === 0 ? (
                    <StateMessage
                        variant="empty"
                        title={t("history.emptyTitle")}
                        description={t("history.emptyDesc")}
                    />
                ) : filteredHistory.length === 0 ? (
                    <StateMessage
                        variant="empty"
                        compact
                        title={t("history.noMatchTitle")}
                        description={t("history.noMatchDesc")}
                        actionLabel={t("common.clearFilters")}
                        onAction={() => setSearchQuery("")}
                    />
                ) : (
                    <div className="space-y-2.5">
                        {filteredHistory.map((item) => (
                            <div
                                key={item.id}
                                role="button"
                                tabIndex={0}
                                onClick={() => setSelectedItem(item)}
                                onKeyDown={(e) => {
                                    if (e.key === "Enter" || e.key === " ") {
                                        e.preventDefault();
                                        setSelectedItem(item);
                                    }
                                }}
                                className="group flex flex-col justify-between gap-3 rounded-xl border border-border bg-card p-4 text-left transition-all hover:border-primary/50 hover:bg-surface-subtle/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background sm:flex-row sm:items-center"
                            >
                                <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                                    <div className="flex min-w-0 items-center gap-2">
                                        <Badge
                                            variant={
                                                item.engineUsed === "Gemini"
                                                    ? "info"
                                                    : "secondary"
                                            }
                                            className="shrink-0"
                                        >
                                            {formatEngineLabel(item.engineUsed)}
                                        </Badge>
                                        <h3
                                            className="min-w-0 truncate text-sm font-bold text-foreground"
                                            title={item.userInput}
                                        >
                                            {truncateText(item.userInput, 70)}
                                        </h3>
                                    </div>
                                    <p
                                        className="truncate text-xs text-muted-foreground"
                                        title={item.engineResponse}
                                    >
                                        {truncateText(item.engineResponse, 110)}
                                    </p>
                                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                                        <Clock
                                            className="h-3 w-3"
                                            aria-hidden="true"
                                        />
                                        <span>
                                            {formatDate(item.searchDate)}
                                        </span>
                                    </div>
                                </div>

                                <div className="flex shrink-0 items-center gap-1 self-end sm:self-center">
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            copyResponse(
                                                item.id,
                                                item.engineResponse
                                            );
                                        }}
                                        aria-label={t("common.copy")}
                                        title={t("common.copy")}
                                        className="h-8 w-8 text-muted-foreground hover:text-foreground"
                                    >
                                        {copied === item.id ? (
                                            <Check
                                                className="h-4 w-4 text-success"
                                                aria-hidden="true"
                                            />
                                        ) : (
                                            <Copy
                                                className="h-4 w-4"
                                                aria-hidden="true"
                                            />
                                        )}
                                    </Button>
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            deleteItem(item.id);
                                        }}
                                        aria-label={t("common.delete")}
                                        title={t("common.delete")}
                                        className="h-8 w-8 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                                    >
                                        <Trash2
                                            className="h-4 w-4"
                                            aria-hidden="true"
                                        />
                                    </Button>
                                    <ChevronRight
                                        className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-foreground"
                                        aria-hidden="true"
                                    />
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </AppDialog>
    );
}
