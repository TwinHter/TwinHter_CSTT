"use client";

import { Play, Loader2, CheckCircle2, BookOpen, Clock } from "lucide-react";
import { Button } from "../ui/button";
import { Badge } from "../ui/badge";
import { StateMessage } from "../common/state-message";
import type { ParsedSolverAnalysis } from "../../lib/ai-types";
import type { SolverData } from "../../lib/types";

interface SolverModeGuideProps {
    selectedProblemId: string;
    selectedInputs: string[];
    selectedOutputId: string;
    kbData: SolverData | undefined;
    aiResult: ParsedSolverAnalysis | undefined;
    isAnalyzing: boolean;
    onAutoSolve: () => void;
}

export default function SolverModeGuide({
    selectedProblemId,
    selectedInputs,
    selectedOutputId,
    kbData,
    aiResult,
    isAnalyzing,
    onAutoSolve,
}: SolverModeGuideProps) {
    const problemTitle =
        (selectedProblemId &&
            kbData?.problems.find((p) => p.id === selectedProblemId)?.title) ||
        "Bài toán tùy chỉnh";

    const outputLabel =
        kbData?.outputTypes.find((o) => o.id === selectedOutputId)?.label ||
        selectedOutputId;

    const isError =
        aiResult?.status === "Error" || aiResult?.status === "SystemFailed";
    const isSuccess = aiResult?.status === "Success";

    return (
        <div className="flex min-h-0 flex-1 flex-col p-4 sm:p-5">
            {/* HEADER */}
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
                <div className="min-w-0">
                    <h3 className="text-lg font-bold tracking-tight text-foreground">
                        {problemTitle}
                    </h3>
                    <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                        <Badge variant="neutral">
                            {selectedInputs.length} đầu vào
                        </Badge>
                        <span aria-hidden="true">→</span>
                        <Badge variant="success">{outputLabel}</Badge>
                    </div>
                </div>
                <Button
                    type="button"
                    variant="brand"
                    onClick={onAutoSolve}
                    disabled={isAnalyzing}
                >
                    {isAnalyzing ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                        <Play className="h-4 w-4" />
                    )}
                    {isAnalyzing
                        ? "Đang suy luận..."
                        : "Giải bằng Cơ sở tri thức"}
                </Button>
            </div>

            {/* CONTENT */}
            <div className="min-h-0 flex-1 overflow-y-auto pr-1">
                {isError ? (
                    <div className="flex h-full items-center justify-center py-6">
                        <StateMessage
                            variant="error"
                            compact
                            title="Không tìm thấy lời giải"
                            description={
                                aiResult?.error ||
                                "Đã xảy ra lỗi không xác định trong quá trình suy luận."
                            }
                            actionLabel="Thử lại"
                            onAction={onAutoSolve}
                            className="w-full max-w-lg"
                        />
                    </div>
                ) : isSuccess && aiResult?.steps && aiResult.steps.length > 0 ? (
                    <div className="relative ml-3 space-y-4 border-l-2 border-border pl-5">
                        {aiResult.steps.map((step, idx) => (
                            <div key={`${step.id}-${idx}`} className="relative">
                                <span className="absolute -left-[29px] top-3.5 z-10 flex h-4 w-4 items-center justify-center rounded-full border-2 border-primary bg-card">
                                    <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                                </span>

                                <div className="rounded-xl border border-border bg-surface-subtle/60 p-3.5 transition-colors hover:border-primary/40 hover:bg-accent/50">
                                    <div className="mb-1 text-xs font-bold uppercase tracking-wide text-muted-foreground">
                                        Bước {idx + 1}
                                    </div>
                                    <div className="text-sm font-semibold text-foreground">
                                        {step.description}
                                    </div>
                                    <div className="mt-1 font-mono text-xs text-muted-foreground">
                                        Mã bước: {step.id}
                                    </div>
                                </div>
                            </div>
                        ))}

                        {/* Completion Marker */}
                        <div className="relative pt-1">
                            <span className="absolute -left-[29px] top-2 z-10 flex h-4 w-4 items-center justify-center rounded-full bg-success text-success-foreground ring-2 ring-card">
                                <CheckCircle2 className="h-3 w-3" />
                            </span>
                            <div className="text-sm font-bold text-success">
                                Hoàn thành quy trình!
                            </div>

                            {aiResult.processingTimeMs !== undefined && (
                                <p className="mt-1 inline-flex items-center gap-1 text-xs text-muted-foreground">
                                    <Clock className="h-3.5 w-3.5" />
                                    Thời gian xử lý:{" "}
                                    {aiResult.processingTimeMs.toFixed(2)} ms
                                </p>
                            )}
                        </div>
                    </div>
                ) : (
                    <div className="flex h-full items-center justify-center py-6">
                        <StateMessage
                            variant="empty"
                            compact
                            icon={<BookOpen className="h-6 w-6" />}
                            title="Chưa có lời giải"
                            description="Nhấn nút Giải bằng Cơ sở tri thức ở góc trên để hệ thống tự động suy luận các bước giải."
                            className="w-full max-w-md border-none bg-transparent"
                        />
                    </div>
                )}
            </div>
        </div>
    );
}
