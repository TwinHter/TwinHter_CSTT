"use client";

import { useState } from "react";
import { Plus, CheckCircle2, Circle, Trash2, ListChecks } from "lucide-react";
import { Button } from "../components/ui/button";
import {
    Card,
    CardHeader,
    CardTitle,
    CardContent,
} from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import {
    DifficultyBadge,
    PageContainer,
    PageHeader,
    ProgressBar,
    SegmentedTabs,
    StateMessage,
    type SegmentedTabOption,
} from "./common";
import AddChecklistModal from "./add-checklist-modal";
import ProblemDetailModal from "./problem-detail-modal";
import type { ChecklistItem, Problem } from "../lib/types";
import {
    useChecklist,
    useUpdateChecklistItem,
    useDeleteChecklistItem,
} from "../hooks/useChecklist";

type FilterMode = "all" | "completed" | "incomplete";

const FILTER_OPTIONS: SegmentedTabOption<FilterMode>[] = [
    { value: "all", label: "Tất cả" },
    { value: "incomplete", label: "Chưa hoàn thành" },
    { value: "completed", label: "Đã hoàn thành" },
];

export default function ChecklistPage() {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [filterMode, setFilterMode] = useState<FilterMode>("all");
    const [selectedProblem, setSelectedProblem] = useState<Problem | null>(null);

    const updateChecklistItem = useUpdateChecklistItem();
    const deleteChecklistItem = useDeleteChecklistItem();

    const {
        data: checklistData,
        isLoading,
        isError,
        refetch,
    } = useChecklist();

    const items = checklistData ?? [];
    const totalCount = items.length;
    const completedCount = items.filter(
        (item) => item.status === "Completed",
    ).length;
    const completionPercent =
        totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

    const filteredItems = items.filter((item) => {
        if (filterMode === "completed") return item.status === "Completed";
        if (filterMode === "incomplete") return item.status !== "Completed";
        return true;
    });

    const toggleItem = (item: ChecklistItem) => {
        updateChecklistItem.mutate({
            id: item.id,
            status: item.status === "Completed" ? "NotCompleted" : "Completed",
        });
    };

    const deleteItem = (id: number) => {
        deleteChecklistItem.mutate(id);
    };

    const handleItemClick = (item: ChecklistItem) => {
        if (item.problem) setSelectedProblem(item.problem);
    };

    return (
        <PageContainer>
            <PageHeader
                title="Danh sách luyện tập"
                description="Quản lý lộ trình và theo dõi tiến độ hoàn thành các bài tập lập trình của bạn."
                icon={<ListChecks className="h-5 w-5" />}
                actions={
                    <Button
                        type="button"
                        variant="brand"
                        onClick={() => setIsModalOpen(true)}
                    >
                        <Plus className="h-4 w-4" />
                        Thêm nhiệm vụ mới
                    </Button>
                }
            />

            {isLoading ? (
                <StateMessage
                    variant="loading"
                    title="Đang tải danh sách luyện tập..."
                    description="Vui lòng chờ trong giây lát."
                />
            ) : isError ? (
                <StateMessage
                    variant="error"
                    title="Không thể tải danh sách luyện tập"
                    description="Đã xảy ra lỗi khi kết nối đến máy chủ. Vui lòng thử lại."
                    actionLabel="Thử lại"
                    onAction={() => {
                        void refetch();
                    }}
                />
            ) : (
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                    {/* Main Checklist Card */}
                    <Card className="lg:col-span-8">
                        <CardHeader className="flex flex-col gap-4 border-b border-border pb-4 sm:flex-row sm:items-center sm:justify-between">
                            <div>
                                <CardTitle className="text-lg font-bold tracking-tight text-foreground">
                                    Nhiệm vụ của bạn
                                </CardTitle>
                                <p className="mt-0.5 text-xs text-muted-foreground">
                                    Hiển thị {filteredItems.length} / {totalCount}{" "}
                                    nhiệm vụ
                                </p>
                            </div>

                            {/* Filter Tabs */}
                            <SegmentedTabs
                                options={FILTER_OPTIONS}
                                value={filterMode}
                                onChange={setFilterMode}
                                ariaLabel="Lọc danh sách luyện tập"
                            />
                        </CardHeader>

                        <CardContent className="pt-5">
                            {filteredItems.length > 0 ? (
                                <div className="divide-y divide-border">
                                    {filteredItems.map((item) => {
                                        const isCompleted =
                                            item.status === "Completed";
                                        const hasProblem = Boolean(
                                            item.problemId && item.problem,
                                        );

                                        return (
                                            <div
                                                key={item.id}
                                                onClick={() =>
                                                    handleItemClick(item)
                                                }
                                                className={`group flex items-start gap-3 py-3.5 first:pt-0 last:pb-0 sm:gap-4 ${
                                                    hasProblem
                                                        ? "cursor-pointer rounded-lg px-2 -mx-2 transition-colors hover:bg-accent/50"
                                                        : "px-2 -mx-2"
                                                }`}
                                            >
                                                <button
                                                    type="button"
                                                    disabled={
                                                        updateChecklistItem.isPending
                                                    }
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        toggleItem(item);
                                                    }}
                                                    aria-label={
                                                        isCompleted
                                                            ? "Đánh dấu chưa hoàn thành"
                                                            : "Đánh dấu đã hoàn thành"
                                                    }
                                                    className="mt-0.5 shrink-0 rounded-full text-muted-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
                                                >
                                                    {isCompleted ? (
                                                        <CheckCircle2 className="h-5 w-5 text-success" />
                                                    ) : (
                                                        <Circle className="h-5 w-5" />
                                                    )}
                                                </button>

                                                <div className="min-w-0 flex-1">
                                                    <div className="flex flex-wrap items-center gap-2">
                                                        <span
                                                            className={`text-sm break-words ${
                                                                isCompleted
                                                                    ? "text-muted-foreground line-through"
                                                                    : "font-medium text-foreground"
                                                            }`}
                                                        >
                                                            {item.problem
                                                                ? item.problem
                                                                      .title
                                                                : item.description}
                                                        </span>

                                                        <Badge
                                                            variant={
                                                                item.problemId
                                                                    ? "info"
                                                                    : "neutral"
                                                            }
                                                        >
                                                            {item.problemId
                                                                ? "Bài toán"
                                                                : "Tự tạo"}
                                                        </Badge>

                                                        {item.problem && (
                                                            <DifficultyBadge
                                                                difficulty={String(
                                                                    item.problem
                                                                        .difficulty,
                                                                )}
                                                            />
                                                        )}
                                                    </div>
                                                </div>

                                                <button
                                                    type="button"
                                                    disabled={
                                                        deleteChecklistItem.isPending
                                                    }
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        deleteItem(item.id);
                                                    }}
                                                    aria-label="Xóa nhiệm vụ"
                                                    className="shrink-0 rounded-md p-1.5 text-muted-foreground opacity-100 transition-all hover:bg-destructive/10 hover:text-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50 sm:opacity-75 sm:group-hover:opacity-100 sm:focus-within:opacity-100"
                                                >
                                                    <Trash2 className="h-4 w-4" />
                                                </button>
                                            </div>
                                        );
                                    })}
                                </div>
                            ) : (
                                <StateMessage
                                    variant="empty"
                                    compact
                                    title={
                                        filterMode === "all"
                                            ? "Chưa có nhiệm vụ nào"
                                            : filterMode === "completed"
                                              ? "Chưa hoàn thành nhiệm vụ nào"
                                              : "Tuyệt vời! Không còn nhiệm vụ chưa làm"
                                    }
                                    description={
                                        filterMode === "all"
                                            ? "Hãy thêm bài tập hoặc mục tiêu học tập đầu tiên để bắt đầu theo dõi."
                                            : "Chuyển bộ lọc hoặc thêm nhiệm vụ mới để tiếp tục luyện tập."
                                    }
                                    actionLabel={
                                        filterMode === "all"
                                            ? "Thêm nhiệm vụ mới"
                                            : "Xem tất cả"
                                    }
                                    onAction={() => {
                                        if (filterMode === "all") {
                                            setIsModalOpen(true);
                                        } else {
                                            setFilterMode("all");
                                        }
                                    }}
                                />
                            )}
                        </CardContent>
                    </Card>

                    {/* Progress Summary Card */}
                    <Card className="h-fit lg:col-span-4">
                        <CardHeader className="pb-4">
                            <CardTitle className="text-lg font-bold tracking-tight text-foreground">
                                Tiến độ hoàn thành
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="flex items-baseline justify-between">
                                <span className="text-3xl font-bold tracking-tight text-foreground">
                                    {completionPercent}%
                                </span>
                                <Badge
                                    variant={
                                        completionPercent === 100 &&
                                        totalCount > 0
                                            ? "success"
                                            : "info"
                                    }
                                >
                                    {completedCount}/{totalCount} hoàn thành
                                </Badge>
                            </div>

                            <ProgressBar
                                value={completionPercent}
                                label="Tiến độ hoàn thành"
                                showPercent
                                variant={
                                    completionPercent === 100
                                        ? "success"
                                        : "primary"
                                }
                            />

                            <div className="grid grid-cols-2 gap-3 pt-2">
                                <div className="rounded-lg border border-border bg-surface-subtle p-3">
                                    <p className="text-xs text-muted-foreground">
                                        Đã hoàn thành
                                    </p>
                                    <p className="mt-1 text-lg font-bold text-success">
                                        {completedCount}
                                    </p>
                                </div>
                                <div className="rounded-lg border border-border bg-surface-subtle p-3">
                                    <p className="text-xs text-muted-foreground">
                                        Còn lại
                                    </p>
                                    <p className="mt-1 text-lg font-bold text-foreground">
                                        {totalCount - completedCount}
                                    </p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            )}

            <AddChecklistModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
            />
            {selectedProblem && (
                <ProblemDetailModal
                    problem={selectedProblem}
                    onClose={() => setSelectedProblem(null)}
                />
            )}
        </PageContainer>
    );
}
