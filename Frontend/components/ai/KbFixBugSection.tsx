"use client";

import { useState } from "react";
import {
    Loader2,
    Bug,
    CheckCircle,
    AlertTriangle,
    FileCode,
    Clock,
    Terminal,
    AlertCircle,
} from "lucide-react";
import { Button } from "../ui/button";
import {
    Card,
    CardHeader,
    CardTitle,
    CardContent,
} from "../ui/card";
import { Badge } from "../ui/badge";
import { CodeBlock, CodeTextarea, InlineAlert } from "../common";
import { useKbFixBug } from "../../hooks/useAiHelper";
import type { KbFixBugItem } from "../../lib/ai-types";

export default function KbFixBugSection() {
    const [code, setCode] = useState<string>("");
    const { mutate, isPending, isError, data: result } = useKbFixBug();

    const handleAnalyze = () => {
        if (!code.trim() || isPending) return;
        mutate({ sourceCode: code });
    };

    const getStatusBadge = (status: string) => {
        switch (status.toLowerCase()) {
            case "success":
                return (
                    <Badge variant="success" className="gap-1.5 px-3 py-1">
                        <CheckCircle className="h-3.5 w-3.5" />
                        Mã nguồn hợp lệ
                    </Badge>
                );
            case "error":
                return (
                    <Badge
                        variant="destructiveSoft"
                        className="gap-1.5 px-3 py-1"
                    >
                        <AlertCircle className="h-3.5 w-3.5" />
                        Phát hiện lỗi
                    </Badge>
                );
            case "failed":
            case "systemfailed":
                return (
                    <Badge variant="warning" className="gap-1.5 px-3 py-1">
                        <AlertTriangle className="h-3.5 w-3.5" />
                        Lỗi hệ thống
                    </Badge>
                );
            default:
                return (
                    <Badge variant="neutral" className="gap-1.5 px-3 py-1">
                        <Terminal className="h-3.5 w-3.5" />
                        {status}
                    </Badge>
                );
        }
    };

    return (
        <div className="flex flex-1 flex-col gap-5">
            {/* Input Area */}
            <Card>
                <CardHeader className="flex flex-col gap-3 pb-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-2.5">
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-info/15 text-info">
                            <FileCode className="h-4 w-4" />
                        </div>
                        <CardTitle className="text-base font-bold tracking-tight text-foreground">
                            Mã nguồn (C/C++)
                        </CardTitle>
                    </div>
                    <Button
                        type="button"
                        variant="brand"
                        onClick={handleAnalyze}
                        disabled={isPending || !code.trim()}
                    >
                        {isPending ? (
                            <>
                                <Loader2 className="h-4 w-4 animate-spin" />
                                Đang phân tích...
                            </>
                        ) : (
                            <>
                                <Bug className="h-4 w-4" />
                                Kiểm tra lỗi
                            </>
                        )}
                    </Button>
                </CardHeader>

                <CardContent>
                    <div className="relative">
                        <CodeTextarea
                            aria-label="Nhập mã nguồn C/C++"
                            className="h-56 resize-y"
                            value={code}
                            onChange={(e) => setCode(e.target.value)}
                            placeholder="// Nhập mã nguồn C/C++ của bạn vào đây..."
                        />
                        <div className="mt-2 flex justify-end text-xs font-medium text-muted-foreground">
                            {code.length} ký tự
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Request Error State */}
            {isError && (
                <InlineAlert
                    variant="destructive"
                    title="Không thể phân tích mã nguồn"
                    message="Đã xảy ra lỗi khi gửi yêu cầu đến máy chủ. Vui lòng thử lại."
                    actionLabel="Thử lại"
                    onAction={handleAnalyze}
                />
            )}

            {/* Results Area */}
            {result && !isError && (
                <div className="flex flex-1 flex-col gap-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="text-lg font-bold tracking-tight text-foreground">
                            Kết quả phân tích
                        </h3>
                        {getStatusBadge(result.status)}
                    </div>

                    {/* Case 1: Success */}
                    {result.status.toLowerCase() === "success" && (
                        <Card className="border-success/30 bg-success/10 p-6 text-center">
                            <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-success/15 text-success">
                                <CheckCircle className="h-7 w-7" />
                            </div>
                            <h4 className="text-base font-bold text-success">
                                Mã nguồn hợp lệ!
                            </h4>
                            <p className="mt-1 text-sm text-muted-foreground">
                                Không tìm thấy lỗi cú pháp nào trong đoạn mã
                                nguồn của bạn.
                            </p>
                        </Card>
                    )}

                    {/* Case 2: Error list */}
                    {result.status.toLowerCase() === "error" &&
                        result.analysisResult && (
                            <div className="grid gap-3">
                                {result.analysisResult.map((err, idx) => (
                                    <ErrorCard key={idx} error={err} />
                                ))}
                            </div>
                        )}

                    {/* Case 3: Failed / Raw Log */}
                    {(result.status.toLowerCase() === "failed" ||
                        result.status.toLowerCase() === "systemfailed" ||
                        (!result.analysisResult &&
                            result.status.toLowerCase() !== "success")) && (
                        <Card className="p-4">
                            <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-muted-foreground">
                                <Terminal className="h-4 w-4" />
                                Nhật ký đầu ra chi tiết
                            </div>
                            <CodeBlock
                                code={
                                    result.raw_log ||
                                    "Không có dữ liệu nhật ký trả về."
                                }
                                copyable
                                preClassName="whitespace-pre-wrap text-xs sm:text-xs"
                            />
                        </Card>
                    )}

                    {/* Metadata Footer */}
                    <div className="flex items-center justify-end gap-3 border-t border-border pt-2 text-xs font-medium text-muted-foreground">
                        <span className="inline-flex items-center gap-1">
                            <Clock className="h-3.5 w-3.5" />
                            {result.processingTimeMs
                                ? `${result.processingTimeMs.toFixed(2)} ms`
                                : "Không rõ"}
                        </span>
                        <span>•</span>
                        <span>
                            {new Date(result.createdAt).toLocaleString("vi-VN")}
                        </span>
                    </div>
                </div>
            )}
        </div>
    );
}

function ErrorCard({ error }: { error: KbFixBugItem }) {
    const isError = error.level?.toLowerCase().includes("error");

    return (
        <Card
            className={`border-l-4 p-4 transition-shadow hover:shadow-md ${
                isError ? "border-l-destructive" : "border-l-warning"
            }`}
        >
            {/* Header: Line & Level */}
            <div className="mb-2 flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                    <span
                        className={`flex h-6 w-6 items-center justify-center rounded-md text-xs font-bold ${
                            isError
                                ? "bg-destructive/10 text-destructive"
                                : "bg-warning/15 text-warning"
                        }`}
                    >
                        {error.line ?? "?"}
                    </span>
                    <span className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
                        Dòng {error.line ?? "không xác định"}
                    </span>
                </div>
                {error.level && (
                    <Badge
                        variant={isError ? "destructiveSoft" : "warning"}
                        className="font-mono uppercase"
                    >
                        {error.level}
                    </Badge>
                )}
            </div>

            {/* Error Message */}
            <p className="mb-3 text-sm font-semibold text-foreground">
                {error.message}
            </p>

            {/* Fix Suggestion */}
            {error.fix && (
                <div className="overflow-hidden rounded-lg border border-info/30 bg-info/10">
                    <div className="flex items-center gap-1.5 border-b border-info/20 px-3 py-1.5 text-xs font-bold uppercase tracking-wide text-info">
                        <CheckCircle className="h-3.5 w-3.5" />
                        Gợi ý chỉnh sửa
                    </div>
                    <div className="bg-card/80 p-3 font-mono text-sm text-foreground">
                        {error.fix}
                    </div>
                </div>
            )}

            {/* Raw Compiler Output */}
            {error.raw && (
                <details className="group mt-3">
                    <summary className="flex w-fit cursor-pointer select-none items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground">
                        <span className="transition-transform group-open:rotate-90">
                            ▶
                        </span>
                        Chi tiết trình biên dịch
                    </summary>
                    <CodeBlock
                        code={error.raw}
                        copyable
                        className="mt-2"
                        preClassName="p-3 text-xs sm:text-xs"
                    />
                </details>
            )}
        </Card>
    );
}
