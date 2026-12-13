"use client";

import { useState } from "react";
import { useTranslation } from "react-i18next";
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
    const { t, i18n } = useTranslation();
    const [analysis, setAnalysis] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const [copied, setCopied] = useState(false);

    const primaryTopic = problem.topics?.[0]?.name ?? t("common.other");

    const analyzeCode = async () => {
        setLoading(true);
        await new Promise((resolve) => setTimeout(resolve, 1500));
        setAnalysis(
            i18n.language === "vi"
                ? `## Phân tích bài toán "${problem.title}"\n\n**Hướng tiếp cận:**\nBài toán này vận dụng kiến thức về ${primaryTopic}. Lời giải tối ưu thường chia bài toán lớn thành các bài toán con và kết hợp kết quả hợp lý.\n\n**Độ phức tạp dự kiến:**\n- Thời gian: O(n log n)\n- Bộ nhớ: O(n)\n\n**Các bước thực hiện chính:**\n- Đọc và chuẩn hóa dữ liệu đầu vào\n- Áp dụng thuật toán phù hợp với giới hạn bài toán\n- Kiểm tra biên và xuất kết quả\n\n**Lỗi thường gặp:**\n- Quên xử lý trường hợp đầu vào rỗng hoặc kích thước nhỏ\n- Tràn số nguyên với dữ liệu lớn\n- Lỗi lệch chỉ số (off-by-one) trong vòng lặp`
                : `## Problem Analysis: "${problem.title}"\n\n**Approach:**\nThis problem builds on ${primaryTopic}. An optimal solution typically breaks the problem into smaller subproblems and combines their results efficiently.\n\n**Expected Complexity:**\n- Time: O(n log n)\n- Space: O(n)\n\n**Key Implementation Steps:**\n- Read and normalize the input data\n- Apply an algorithm suited to the problem constraints\n- Verify edge cases and output the result\n\n**Common Pitfalls:**\n- Missing empty or minimal input edge cases\n- Integer overflow on large inputs\n- Off-by-one errors in loops`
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
                problem.description?.trim() || t("ai.modal.description")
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
                                        ? t("ai.kbFixBug.analyzing")
                                        : t("common.retry")}
                                </span>
                            </Button>
                        )}
                        <Button
                            type="button"
                            variant="outline"
                            onClick={onClose}
                        >
                            {t("common.close")}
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
                        {t("ai.modal.title")}
                    </h3>
                    <p className="mt-1.5 max-w-md text-sm text-muted-foreground">
                        {t("ai.modal.description")}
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
                                <span>{t("ai.kbFixBug.analyzing")}</span>
                            </>
                        ) : (
                            <>
                                <Sparkles
                                    className="h-4 w-4"
                                    aria-hidden="true"
                                />
                                <span>{t("ai.modal.title")}</span>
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
