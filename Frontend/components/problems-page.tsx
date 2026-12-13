"use client";

import { useState, useMemo, useRef } from "react";
import { useTranslation } from "react-i18next";
import { Search, ChevronDown, Filter, Code2, X } from "lucide-react";
import { Button } from "../components/ui/button";
import { Badge } from "../components/ui/badge";
import {
    IconInput,
    NativeSelect,
    PageContainer,
    PageHeader,
    StateMessage,
} from "./common";
import ProblemCard from "../components/problem-card";
import ProblemDetailModal from "../components/problem-detail-modal";
import type { Problem } from "../lib/types";
import { useTopicSearch } from "../hooks/useTopics";
import { useProblems } from "../hooks/useProblems";
import { useDismiss } from "../hooks/useDismiss";

type OpenDropdown = "source" | "difficulty" | "topic" | null;

const DIFFICULTY_LEVELS = [800, 1000, 1100, 1200, 1400, 1600, 1800, 2000];

export default function ProblemsPage() {
    const { t } = useTranslation();

    const sourceOptions = useMemo(
        () =>
            [
                { value: "Leetcode", label: "LeetCode" },
                { value: "Codeforces", label: "Codeforces" },
                { value: "Other", label: t("problems.sourceOther") },
            ] as const,
        [t],
    );

    const difficultyPresets = useMemo(
        () =>
            [
                { key: "easy", label: t("problems.presets.easy"), min: 800, max: 1200 },
                { key: "medium", label: t("problems.presets.medium"), min: 1200, max: 1600 },
                { key: "hard", label: t("problems.presets.hard"), min: 1600, max: 2000 },
            ] as const,
        [t],
    );

    const getSourceLabel = (source: string | null | undefined): string => {
        if (!source) return t("common.all");
        return sourceOptions.find((item) => item.value === source)?.label ?? source;
    };
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedSource, setSelectedSource] = useState<string | null>(null);
    const [minDifficulty, setMinDifficulty] = useState<number | null>(null);
    const [maxDifficulty, setMaxDifficulty] = useState<number | null>(null);
    const [selectedTopic, setSelectedTopic] = useState<number | null>(null);

    const [openDropdown, setOpenDropdown] = useState<OpenDropdown>(null);
    const filterBarRef = useRef<HTMLDivElement>(null);

    const [selectedProblem, setSelectedProblem] = useState<Problem | null>(null);

    const [activeFilters, setActiveFilters] = useState({
        title: "",
        source: undefined as string | undefined,
        topicId: undefined as string | undefined,
        minDiff: undefined as number | undefined,
        maxDiff: undefined as number | undefined,
    });

    const { data: allTopics } = useTopicSearch();
    const {
        data: problems = [],
        isLoading,
        isError,
        refetch,
    } = useProblems(activeFilters);

    useDismiss(filterBarRef, openDropdown !== null, () =>
        setOpenDropdown(null),
    );

    const filteredProblems = useMemo(() => {
        return problems.filter((p: Problem) =>
            p.title?.toLowerCase().includes(activeFilters.title.toLowerCase()),
        );
    }, [problems, activeFilters]);

    const hasActiveFilters = Boolean(
        activeFilters.title ||
            activeFilters.source ||
            activeFilters.topicId ||
            activeFilters.minDiff !== undefined ||
            activeFilters.maxDiff !== undefined,
    );

    const toggleDropdown = (name: Exclude<OpenDropdown, null>) => {
        setOpenDropdown((prev) => (prev === name ? null : name));
    };

    const handleApplyFilters = () => {
        setActiveFilters({
            title: searchQuery.trim(),
            source: selectedSource || undefined,
            topicId: selectedTopic ? selectedTopic.toString() : undefined,
            minDiff: minDifficulty || undefined,
            maxDiff: maxDifficulty || undefined,
        });
        setOpenDropdown(null);
    };

    const handleClearFilters = () => {
        setSearchQuery("");
        setSelectedSource(null);
        setSelectedTopic(null);
        setMinDifficulty(null);
        setMaxDifficulty(null);
        setOpenDropdown(null);
        setActiveFilters({
            title: "",
            source: undefined,
            topicId: undefined,
            minDiff: undefined,
            maxDiff: undefined,
        });
    };

    const difficultySummary = useMemo(() => {
        if (minDifficulty && maxDifficulty) {
            const matchedPreset = difficultyPresets.find(
                (p) => p.min === minDifficulty && p.max === maxDifficulty,
            );
            return matchedPreset
                ? `${matchedPreset.label} (${minDifficulty}-${maxDifficulty})`
                : `${minDifficulty}-${maxDifficulty}`;
        }
        if (minDifficulty) return `≥ ${minDifficulty}`;
        if (maxDifficulty) return `≤ ${maxDifficulty}`;
        return t("common.all");
    }, [minDifficulty, maxDifficulty, difficultyPresets, t]);

    const selectedTopicName = selectedTopic
        ? allTopics?.find((topic) => topic.id === selectedTopic)?.name
        : null;

    const activeTopicName = activeFilters.topicId
        ? allTopics?.find((topic) => topic.id.toString() === activeFilters.topicId)
              ?.name
        : null;

    return (
        <PageContainer>
            <PageHeader
                title={t("problems.title")}
                description={t("problems.description")}
                icon={<Code2 className="h-5 w-5" />}
                actions={
                    !isLoading && !isError ? (
                        <Badge variant="neutral" className="px-2.5 py-1 text-xs">
                            {t("problems.count", {
                                count: filteredProblems.length,
                            })}
                        </Badge>
                    ) : undefined
                }
            />

            {/* Filter Bar */}
            <div
                ref={filterBarRef}
                className="rounded-xl border border-border bg-card p-3 shadow-sm sm:p-4"
            >
                <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
                    {/* Search */}
                    <div className="min-w-[220px] flex-1">
                        <IconInput
                            placeholder={t("problems.searchPlaceholder")}
                            aria-label={t("common.search")}
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === "Enter") {
                                    handleApplyFilters();
                                }
                            }}
                            leftIcon={<Search className="h-4 w-4" />}
                            rightElement={
                                searchQuery ? (
                                    <button
                                        type="button"
                                        onClick={() => setSearchQuery("")}
                                        aria-label={t("common.close")}
                                        className="rounded p-0.5 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                                    >
                                        <X className="h-3.5 w-3.5" />
                                    </button>
                                ) : undefined
                            }
                            className="h-10 rounded-lg"
                        />
                    </div>

                    {/* Source filter */}
                    <div className="relative">
                        <Button
                            type="button"
                            onClick={() => toggleDropdown("source")}
                            variant="outline"
                            aria-expanded={openDropdown === "source"}
                            aria-haspopup="listbox"
                            className="h-10 gap-2 rounded-lg"
                        >
                            <span>
                                {t("problems.sourceLabel")}:{" "}
                                {getSourceLabel(selectedSource)}
                            </span>
                            <ChevronDown
                                className={`h-4 w-4 text-muted-foreground transition-transform ${
                                    openDropdown === "source" ? "rotate-180" : ""
                                }`}
                            />
                        </Button>

                        {openDropdown === "source" && (
                            <div
                                role="listbox"
                                aria-label={t("problems.sourceLabel")}
                                className="absolute left-0 top-full z-30 mt-2 min-w-48 overflow-hidden rounded-xl border border-border bg-popover p-1 text-popover-foreground shadow-lg"
                            >
                                <button
                                    type="button"
                                    onClick={() => {
                                        setSelectedSource(null);
                                        setOpenDropdown(null);
                                    }}
                                    className={`block w-full rounded-lg px-3 py-2 text-left text-sm transition-colors hover:bg-accent hover:text-accent-foreground ${
                                        selectedSource === null
                                            ? "bg-primary/10 font-semibold text-primary"
                                            : ""
                                    }`}
                                >
                                    {t("common.all")}
                                </button>
                                {sourceOptions.map((source) => (
                                    <button
                                        type="button"
                                        key={source.value}
                                        onClick={() => {
                                            setSelectedSource(source.value);
                                            setOpenDropdown(null);
                                        }}
                                        className={`block w-full rounded-lg px-3 py-2 text-left text-sm transition-colors hover:bg-accent hover:text-accent-foreground ${
                                            selectedSource === source.value
                                                ? "bg-primary/10 font-semibold text-primary"
                                                : ""
                                        }`}
                                    >
                                        {source.label}
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Difficulty filter */}
                    <div className="relative">
                        <Button
                            type="button"
                            onClick={() => toggleDropdown("difficulty")}
                            variant="outline"
                            aria-expanded={openDropdown === "difficulty"}
                            aria-haspopup="dialog"
                            className="h-10 gap-2 rounded-lg"
                        >
                            <span>
                                {t("problems.difficultyLabel")}:{" "}
                                {difficultySummary}
                            </span>
                            <ChevronDown
                                className={`h-4 w-4 text-muted-foreground transition-transform ${
                                    openDropdown === "difficulty"
                                        ? "rotate-180"
                                        : ""
                                }`}
                            />
                        </Button>

                        {openDropdown === "difficulty" && (
                            <div className="absolute left-0 top-full z-30 mt-2 w-64 space-y-3 rounded-xl border border-border bg-popover p-4 text-popover-foreground shadow-lg">
                                <div>
                                    <p className="mb-2 text-xs font-bold uppercase tracking-wide text-muted-foreground">
                                        {t("problems.difficultyLabel")}
                                    </p>
                                    <div className="flex flex-wrap gap-1.5">
                                        {difficultyPresets.map((preset) => {
                                            const isSelected =
                                                minDifficulty === preset.min &&
                                                maxDifficulty === preset.max;
                                            return (
                                                <button
                                                    type="button"
                                                    key={preset.key}
                                                    onClick={() => {
                                                        setMinDifficulty(preset.min);
                                                        setMaxDifficulty(preset.max);
                                                    }}
                                                    className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
                                                        isSelected
                                                            ? "border-primary bg-primary/10 text-primary"
                                                            : "border-border bg-surface-subtle text-foreground hover:bg-accent"
                                                    }`}
                                                >
                                                    {preset.label}
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>

                                <div className="space-y-1.5">
                                    <label
                                        htmlFor="min-difficulty-select"
                                        className="block text-xs font-semibold text-foreground"
                                    >
                                        {t("problems.minDifficulty")}
                                    </label>
                                    <NativeSelect
                                        id="min-difficulty-select"
                                        value={minDifficulty || ""}
                                        onChange={(e) =>
                                            setMinDifficulty(
                                                e.target.value
                                                    ? Number(e.target.value)
                                                    : null,
                                            )
                                        }
                                    >
                                        <option value="">
                                            {t("problems.any")}
                                        </option>
                                        {DIFFICULTY_LEVELS.map((level) => (
                                            <option key={level} value={level}>
                                                {level}
                                            </option>
                                        ))}
                                    </NativeSelect>
                                </div>

                                <div className="space-y-1.5">
                                    <label
                                        htmlFor="max-difficulty-select"
                                        className="block text-xs font-semibold text-foreground"
                                    >
                                        {t("problems.maxDifficulty")}
                                    </label>
                                    <NativeSelect
                                        id="max-difficulty-select"
                                        value={maxDifficulty || ""}
                                        onChange={(e) =>
                                            setMaxDifficulty(
                                                e.target.value
                                                    ? Number(e.target.value)
                                                    : null,
                                            )
                                        }
                                    >
                                        <option value="">
                                            {t("problems.any")}
                                        </option>
                                        {DIFFICULTY_LEVELS.map((level) => (
                                            <option key={level} value={level}>
                                                {level}
                                            </option>
                                        ))}
                                    </NativeSelect>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Topic filter */}
                    <div className="relative">
                        <Button
                            type="button"
                            onClick={() => toggleDropdown("topic")}
                            variant="outline"
                            aria-expanded={openDropdown === "topic"}
                            aria-haspopup="listbox"
                            className="h-10 gap-2 rounded-lg"
                        >
                            <span className="max-w-[160px] truncate">
                                {t("problems.topicLabel")}:{" "}
                                {selectedTopicName ?? t("problems.allTopics")}
                            </span>
                            <ChevronDown
                                className={`h-4 w-4 text-muted-foreground transition-transform ${
                                    openDropdown === "topic" ? "rotate-180" : ""
                                }`}
                            />
                        </Button>

                        {openDropdown === "topic" && (
                            <div
                                role="listbox"
                                aria-label={t("problems.topicLabel")}
                                className="absolute left-0 top-full z-30 mt-2 max-h-64 min-w-64 overflow-y-auto rounded-xl border border-border bg-popover p-2 text-popover-foreground shadow-lg"
                            >
                                <label className="flex cursor-pointer items-center gap-2 rounded-lg px-3 py-2 transition-colors hover:bg-accent">
                                    <input
                                        type="radio"
                                        name="topic"
                                        checked={selectedTopic === null}
                                        onChange={() => {
                                            setSelectedTopic(null);
                                            setOpenDropdown(null);
                                        }}
                                        className="h-4 w-4 accent-primary"
                                    />
                                    <span className="text-sm">
                                        {t("problems.allTopics")}
                                    </span>
                                </label>
                                {allTopics?.map(({ id, name }) => (
                                    <label
                                        key={id}
                                        className="flex cursor-pointer items-center gap-2 rounded-lg px-3 py-2 transition-colors hover:bg-accent"
                                    >
                                        <input
                                            type="radio"
                                            name="topic"
                                            checked={selectedTopic === id}
                                            onChange={() => {
                                                setSelectedTopic(id);
                                                setOpenDropdown(null);
                                            }}
                                            className="h-4 w-4 accent-primary"
                                        />
                                        <span className="text-sm">{name}</span>
                                    </label>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2">
                        <Button
                            type="button"
                            onClick={handleApplyFilters}
                            variant="brand"
                            className="h-10 rounded-lg"
                        >
                            <Filter className="h-4 w-4" />
                            {t("problems.apply")}
                        </Button>

                        <Button
                            type="button"
                            onClick={handleClearFilters}
                            variant="outline"
                            className="h-10 rounded-lg"
                        >
                            {t("problems.clearFilters")}
                        </Button>
                    </div>
                </div>

                {/* Active filter chips */}
                {hasActiveFilters && (
                    <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-border pt-3">
                        <Filter
                            className="h-3.5 w-3.5 text-muted-foreground"
                            aria-hidden="true"
                        />
                        {activeFilters.title && (
                            <Badge variant="info">
                                {t("common.search")}: &ldquo;
                                {activeFilters.title}&rdquo;
                            </Badge>
                        )}
                        {activeFilters.source && (
                            <Badge variant="secondary">
                                {t("problems.sourceLabel")}:{" "}
                                {getSourceLabel(activeFilters.source)}
                            </Badge>
                        )}
                        {(activeFilters.minDiff !== undefined ||
                            activeFilters.maxDiff !== undefined) && (
                            <Badge variant="warning">
                                {t("problems.difficultyLabel")}:{" "}
                                {activeFilters.minDiff && activeFilters.maxDiff
                                    ? `${activeFilters.minDiff}-${activeFilters.maxDiff}`
                                    : activeFilters.minDiff
                                      ? `≥ ${activeFilters.minDiff}`
                                      : `≤ ${activeFilters.maxDiff}`}
                            </Badge>
                        )}
                        {activeTopicName && (
                            <Badge variant="info">
                                {t("problems.topicLabel")}: {activeTopicName}
                            </Badge>
                        )}
                    </div>
                )}
            </div>

            {/* Problems list with explicit Loading / Error / Empty states */}
            {isLoading ? (
                <StateMessage
                    variant="loading"
                    title={t("problems.loadingTitle")}
                    description={t("problems.loadingDesc")}
                />
            ) : isError ? (
                <StateMessage
                    variant="error"
                    title={t("problems.errorTitle")}
                    description={t("problems.errorDesc")}
                    actionLabel={t("common.retry")}
                    onAction={() => {
                        void refetch();
                    }}
                />
            ) : filteredProblems.length > 0 ? (
                <div className="space-y-3">
                    {filteredProblems.map((problem: Problem) => (
                        <ProblemCard
                            key={problem.id}
                            problem={problem}
                            onClick={() => setSelectedProblem(problem)}
                        />
                    ))}
                </div>
            ) : (
                <StateMessage
                    variant="empty"
                    title={
                        hasActiveFilters
                            ? t("problems.emptyFilteredTitle")
                            : t("problems.emptyTitle")
                    }
                    description={
                        hasActiveFilters
                            ? t("problems.emptyFilteredDesc")
                            : t("problems.emptyDesc")
                    }
                    actionLabel={
                        hasActiveFilters
                            ? t("problems.clearFilters")
                            : undefined
                    }
                    onAction={hasActiveFilters ? handleClearFilters : undefined}
                />
            )}

            {selectedProblem && (
                <ProblemDetailModal
                    problem={selectedProblem}
                    onClose={() => setSelectedProblem(null)}
                />
            )}
        </PageContainer>
    );
}
