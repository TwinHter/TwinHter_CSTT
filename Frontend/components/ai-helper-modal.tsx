"use client";

import { useState } from "react";
import { Check, Copy, Loader2, RefreshCw, Sparkles } from "lucide-react";
import { Button } from "../components/ui/button";
import { AppDialog } from "../components/common/app-dialog";
import type { Problem } from "../lib/types";

export interface AiHelperModalProps {
    problem: Problem;
    onClose: () => void;
}

export default function AiHelperModal({
    problem,
    onClose,
}: AiHelperModalProps) {
    const [analysis, setAnalysis] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const [copied, setCopied] = useState(false);

    const primaryTopic = problem.topics?.[0]?.name ?? "thuật toán cơ bản";

    const analyzeCode = async () => {
        setLoading(true);
        await new Promise((resolve) => setTimeout(resolve, 1500));
        setAnalysis(
            `## Phân tích bài toán "${problem.title}"\n\n**Hướng tiếp cận:**\nBài toán này vận dụng kiến thức về ${primaryTopic}. Lời giải tối ưu thường chia bài toán lớn thành các bài toán con và kết hợp kết quả hợp lý.\n\n**Độ phức tạp dự kiến:**\n- Thời gian: O(n log n)\n- Bộ nhớ: O(n)\n\n**Các bước thực hiện chính:**\n- Đọc và chuẩn hóa dữ liệu đầu vào\n- Áp dụng thuật toán phù hợp với giới hạn bài toán\n- Kiểm tra biên và xuất kết quả\n\n**Lỗi thường gặp:**\n- Quên xử lý trường hợp đầu vào rỗng hoặc kích thước nhỏ\n- Tràn số nguyên với dữ liệu lớn\n- Lỗi lệch chỉ số (off-by-one) trong vòng lặp`
        );
        setLoading(false);
    };

    const copyAnalysis = () => {
        if (analysis) {
            navigator.clipboard.writeText(analysis);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        }
    };

    return (
        <AppDialog
            open={true}
            onOpenChange={(open) => {
                if (!open) onClose();
            }}
            size="4xl"
            icon={<Sparkles className="h-5 w-5" aria-hidden="true" />}
            title={problem.title}
            description={
                problem.description?.trim() ||
                "Nhận phân tích hướng tiếp cận và gợi ý giải bài từ Trợ lý AI"
            }
            footer={
                <div className="flex w-full flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        {analysis && (
                            <Button
                                type="button"
                                variant="outline"
                                onClick={copyAnalysis}
                                className="gap-2"
                            >
                                {copied ? (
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
                                        <span>Sao chép phân tích</span>
                                    </>
                                )}
                            </Button>
                        )}
                    </div>
                    <div className="flex flex-wrap justify-end gap-2">
                        {analysis && (
                            <Button
                                type="button"
                                variant="brand"
                                onClick={analyzeCode}
                                disabled={loading}
                                className="gap-2"
                            >
                                {loading ? (
                                    <Loader2
                                        className="h-4 w-4 animate-spin"
                                        aria-hidden="true"
                                    />
                                ) : (
                                    <RefreshCw
                                        className="h-4 w-4"
                                        aria-hidden="true"
                                    />
                                )}
                                <span>
                                    {loading
                                        ? "Đang phân tích..."
                                        : "Phân tích lại"}
                                </span>
                            </Button>
                        )}
                        <Button
                            type="button"
                            variant="outline"
                            onClick={onClose}
                        >
                            Đóng
                        </Button>
                    </div>
                </div>
            }
        >
            {!analysis ? (
                <div className="flex min-h-60 flex-col items-center justify-center rounded-xl border border-dashed border-border bg-surface-subtle/60 px-6 py-10 text-center">
                    <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
                        <Sparkles className="h-6 w-6" aria-hidden="true" />
                    </div>
                    <h3 className="text-base font-bold text-foreground">
                        Phân tích bài toán cùng Trợ lý AI
                    </h3>
                    <p className="mt-1.5 max-w-md text-sm text-muted-foreground">
                        Nhận gợi ý hướng tiếp cận, đánh giá độ phức tạp và các
                        lỗi thường gặp cho bài toán này.
                    </p>
                    <Button
                        type="button"
                        variant="brand"
                        size="lg"
                        onClick={analyzeCode}
                        disabled={loading}
                        className="mt-5 gap-2"
                    >
                        {loading ? (
                            <>
                                <Loader2
                                    className="h-4 w-4 animate-spin"
                                    aria-hidden="true"
                                />
                                <span>Đang phân tích...</span>
                            </>
                        ) : (
                            <>
                                <Sparkles
                                    className="h-4 w-4"
                                    aria-hidden="true"
                                />
                                <span>Phân tích cùng AI</span>
                            </>
                        )}
                    </Button>
                </div>
            ) : (
                <div className="space-y-4 rounded-xl border border-border bg-surface-subtle/50 p-5 text-sm">
                    {analysis.split("\n\n").map((paragraph, idx) => {
                        if (paragraph.startsWith("## ")) {
                            return (
                                <h3
                                    key={idx}
                                    className="text-base font-bold tracking-tight text-foreground"
                                >
                                    {paragraph.replace("## ", "")}
                                </h3>
                            );
                        }

                        const lines = paragraph.split("\n");
                        if (
                            lines.length > 1 &&
                            lines[0].startsWith("**") &&
                            lines[0].endsWith("**")
                        ) {
                            const heading = lines[0].slice(2, -2);
                            const rest = lines.slice(1);
                            const isBulletList = rest.every((line) =>
                                line.startsWith("- ")
                            );
                            return (
                                <div key={idx} className="space-y-1.5">
                                    <h4 className="font-bold text-foreground">
                                        {heading}
                                    </h4>
                                    {isBulletList ? (
                                        <ul className="list-inside list-disc space-y-1 text-muted-foreground">
                                            {rest.map((line, i) => (
                                                <li key={i}>
                                                    {line.replace("- ", "")}
                                                </li>
                                            ))}
                                        </ul>
                                    ) : (
                                        <p className="leading-relaxed text-muted-foreground">
                                            {rest.join(" ")}
                                        </p>
                                    )}
                                </div>
                            );
                        }

                        if (paragraph.startsWith("- ")) {
                            return (
                                <ul
                                    key={idx}
                                    className="list-inside list-disc space-y-1 text-muted-foreground"
                                >
                                    {lines.map((line, i) => (
                                        <li key={i}>
                                            {line.replace("- ", "")}
                                        </li>
                                    ))}
                                </ul>
                            );
                        }

                        return (
                            <p
                                key={idx}
                                className="leading-relaxed text-muted-foreground"
                            >
                                {paragraph}
                            </p>
                        );
                    })}
                </div>
            )}
        </AppDialog>
    );
}
