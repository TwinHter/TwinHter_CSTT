"use client";

import { useState } from "react";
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
                description="Thông tin chi tiết, chủ đề liên quan và mã lời giải tham khảo"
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
                                    <span>Mở đề bài gốc</span>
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
                                            <span>Đã sao chép</span>
                                        </>
                                    ) : (
                                        <>
                                            <Copy
                                                className="h-4 w-4"
                                                aria-hidden="true"
                                            />
                                            <span>Sao chép mã</span>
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
                            Đóng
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
                            Nội dung bài toán
                        </h3>
                        <div className="rounded-xl border border-border bg-surface-subtle/60 p-4">
                            <p className="whitespace-pre-wrap text-sm leading-relaxed text-foreground/90">
                                {problem.description?.trim() ||
                                    "Chưa có mô tả chi tiết cho bài toán này."}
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
                                    Mã lời giải tham khảo
                                </h3>
                            </div>
                            {!showSolution ? (
                                <div className="flex min-h-28 flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-border bg-surface-subtle p-6 text-center">
                                    <p className="max-w-md text-sm text-muted-foreground">
                                        Hãy thử tự phân tích và giải bài toán
                                        trước khi xem mã lời giải tham khảo.
                                    </p>
                                    <Button
                                        type="button"
                                        variant="brand"
                                        onClick={handleViewSolution}
                                    >
                                        Xem lời giải
                                    </Button>
                                </div>
                            ) : (
                                <CodeBlock
                                    code={problem.solutionCode}
                                    title="Mã nguồn tham khảo"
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
                                    Chủ đề liên quan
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
                title="Xác nhận xem lời giải"
                footer={
                    <>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setShowConfirmation(false)}
                        >
                            Hủy
                        </Button>
                        <Button
                            type="button"
                            variant="brand"
                            onClick={confirmViewSolution}
                        >
                            Xem lời giải
                        </Button>
                    </>
                }
            >
                <p className="text-sm leading-relaxed text-muted-foreground">
                    Bạn có chắc chắn muốn mở mã lời giải không? Tự suy nghĩ và
                    thử nghiệm trước sẽ giúp bạn ghi nhớ thuật toán tốt hơn.
                </p>
            </AppDialog>
        </>
    );
}
