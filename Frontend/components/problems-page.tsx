"use client";

import { useState, useMemo, useRef } from "react";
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

const SOURCE_OPTIONS = [
    { value: "Leetcode", label: "LeetCode" },
    { value: "Codeforces", label: "Codeforces" },
    { value: "Other", label: "Khác" },
] as const;

const DIFFICULTY_LEVELS = [800, 1000, 1100, 1200, 1400, 1600, 1800, 2000];

const DIFFICULTY_PRESETS = [
    { label: "Dễ", min: 800, max: 1200 },
    { label: "Trung bình", min: 1200, max: 1600 },
    { label: "Khó", min: 1600, max: 2000 },
] as const;

function getSourceLabel(source: string | null | undefined): string {
    if (!source) return "Tất cả";
    return SOURCE_OPTIONS.find((item) => item.value === source)?.label ?? source;
}

export default function ProblemsPage() {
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
            const matchedPreset = DIFFICULTY_PRESETS.find(
                (p) => p.min === minDifficulty && p.max === maxDifficulty,
            );
            return matchedPreset
                ? `${matchedPreset.label} (${minDifficulty}-${maxDifficulty})`
                : `${minDifficulty}-${maxDifficulty}`;
        }
        if (minDifficulty) return `Từ ${minDifficulty}`;
        if (maxDifficulty) return `Đến ${maxDifficulty}`;
        return "Tất cả";
    }, [minDifficulty, maxDifficulty]);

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
                title="Bài tập thuật toán"
                description="Tìm kiếm và lọc bài tập theo nguồn, độ khó và chủ đề để luyện tập hiệu quả."
                icon={<Code2 className="h-5 w-5" />}
                actions={
                    !isLoading && !isError ? (
                        <Badge variant="neutral" className="px-2.5 py-1 text-xs">
                            {filteredProblems.length} bài tập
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
                            placeholder="Tìm kiếm bài toán theo tên..."
                            aria-label="Tìm kiếm bài toán"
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
                                        aria-label="Xóa từ khóa tìm kiếm"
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
                            <span>Nguồn: {getSourceLabel(selectedSource)}</span>
                            <ChevronDown
                                className={`h-4 w-4 text-muted-foreground transition-transform ${
                                    openDropdown === "source" ? "rotate-180" : ""
                                }`}
                            />
                        </Button>

                        {openDropdown === "source" && (
                            <div
                                role="listbox"
                                aria-label="Chọn nguồn bài tập"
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
                                    Tất cả
                                </button>
                                {SOURCE_OPTIONS.map((source) => (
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
                            <span>Độ khó: {difficultySummary}</span>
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
                                        Mức nhanh
                                    </p>
                                    <div className="flex flex-wrap gap-1.5">
                                        {DIFFICULTY_PRESETS.map((preset) => {
                                            const isSelected =
                                                minDifficulty === preset.min &&
                                                maxDifficulty === preset.max;
                                            return (
                                                <button
                                                    type="button"
                                                    key={preset.label}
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
                                        Độ khó tối thiểu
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
                                        <option value="">Tất cả</option>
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
                                        Độ khó tối đa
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
                                        <option value="">Tất cả</option>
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
                                Chủ đề: {selectedTopicName ?? "Tất cả"}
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
                                aria-label="Chọn chủ đề bài tập"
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
                                    <span className="text-sm">Tất cả</span>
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
                            Lọc
                        </Button>

                        <Button
                            type="button"
                            onClick={handleClearFilters}
                            variant="outline"
                            className="h-10 rounded-lg"
                        >
                            Xóa bộ lọc
                        </Button>
                    </div>
                </div>

                {/* Active filter chips */}
                {hasActiveFilters && (
                    <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-border pt-3">
                        <span className="text-xs font-medium text-muted-foreground">
                            Đang lọc:
                        </span>
                        {activeFilters.title && (
                            <Badge variant="info">
                                Từ khóa: &ldquo;{activeFilters.title}&rdquo;
                            </Badge>
                        )}
                        {activeFilters.source && (
                            <Badge variant="secondary">
                                Nguồn: {getSourceLabel(activeFilters.source)}
                            </Badge>
                        )}
                        {(activeFilters.minDiff !== undefined ||
                            activeFilters.maxDiff !== undefined) && (
                            <Badge variant="warning">
                                Độ khó:{" "}
                                {activeFilters.minDiff && activeFilters.maxDiff
                                    ? `${activeFilters.minDiff}-${activeFilters.maxDiff}`
                                    : activeFilters.minDiff
                                      ? `Từ ${activeFilters.minDiff}`
                                      : `Đến ${activeFilters.maxDiff}`}
                            </Badge>
                        )}
                        {activeTopicName && (
                            <Badge variant="info">
                                Chủ đề: {activeTopicName}
                            </Badge>
                        )}
                    </div>
                )}
            </div>

            {/* Problems list with explicit Loading / Error / Empty states */}
            {isLoading ? (
                <StateMessage
                    variant="loading"
                    title="Đang tải danh sách bài tập..."
                    description="Vui lòng chờ trong giây lát."
                />
            ) : isError ? (
                <StateMessage
                    variant="error"
                    title="Không thể tải danh sách bài tập"
                    description="Đã xảy ra lỗi khi kết nối đến máy chủ. Vui lòng thử lại."
                    actionLabel="Thử lại"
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
                    title="Không tìm thấy bài tập phù hợp"
                    description={
                        hasActiveFilters
                            ? "Không có bài tập nào khớp với bộ lọc hiện tại. Hãy thử điều chỉnh hoặc xóa bộ lọc."
                            : "Hiện chưa có bài tập nào trong hệ thống."
                    }
                    actionLabel={hasActiveFilters ? "Xóa bộ lọc" : undefined}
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
