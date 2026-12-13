"use client";

import { useState } from "react";
import {
    Send,
    Loader2,
    RotateCcw,
    Code,
    Lightbulb,
    Bot,
    Clock,
} from "lucide-react";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Card } from "../ui/card";
import {
    InlineAlert,
    SegmentedTabs,
    StateMessage,
    type SegmentedTabOption,
} from "../common";
import { useAnalyzeCode } from "../../hooks/useAiHelper";
import type { GeminiResponse } from "../../lib/ai-types";
import type { TaskType } from "../../lib/constants";

interface Message {
    id: string;
    role: "user" | "assistant";
    content: string;
    modelUsed?: string;
    createdAt?: string;
    processingTimeMs?: number;
}

interface ChatErrorState {
    message: string;
    lastPrompt: string;
}

const TASK_TYPE_OPTIONS: SegmentedTabOption<TaskType>[] = [
    {
        value: "syntax_check_llm",
        label: "Kiểm tra cú pháp",
        icon: <Code className="h-3.5 w-3.5" />,
    },
    {
        value: "task_solver_llm",
        label: "Giải bài toán",
        icon: <Lightbulb className="h-3.5 w-3.5" />,
    },
];

export default function LlmChatSection() {
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState("");
    const [loading, setLoading] = useState(false);
    const [errorState, setErrorState] = useState<ChatErrorState | null>(null);
    const [taskType, setTaskType] = useState<TaskType>("syntax_check_llm");

    const analyzeCodeMutation = useAnalyzeCode();

    const handleNewConversation = () => {
        setMessages([]);
        setInput("");
        setErrorState(null);
    };

    const sendPrompt = async (promptText: string, appendUserMessage: boolean) => {
        const trimmed = promptText.trim();
        if (!trimmed || loading) return;

        setLoading(true);
        setErrorState(null);

        if (appendUserMessage) {
            const userMessage: Message = {
                id: Date.now().toString(),
                role: "user",
                content: trimmed,
            };
            setMessages((prev) => [...prev, userMessage]);
            setInput("");
        }

        try {
            const aiResponse: GeminiResponse =
                await analyzeCodeMutation.mutateAsync({
                    prompt: trimmed,
                    taskType,
                });

            if (
                aiResponse.status === "Success" ||
                aiResponse.status === "success"
            ) {
                const assistantMessage: Message = {
                    id: (Date.now() + 1).toString(),
                    role: "assistant",
                    content:
                        aiResponse.response || "Không có nội dung phản hồi.",
                    modelUsed: aiResponse.modelVersionUsed,
                    createdAt: aiResponse.timestamp,
                    processingTimeMs: aiResponse.processingTimeMs,
                };
                setMessages((prev) => [...prev, assistantMessage]);
            } else {
                setErrorState({
                    message:
                        aiResponse.errorMessage ||
                        "Yêu cầu không thành công. Vui lòng thử lại.",
                    lastPrompt: trimmed,
                });
            }
        } catch {
            setErrorState({
                message:
                    "Không thể kết nối đến máy chủ AI. Vui lòng kiểm tra kết nối và thử lại.",
                lastPrompt: trimmed,
            });
        } finally {
            setLoading(false);
        }
    };

    const handleSendMessage = () => {
        void sendPrompt(input, true);
    };

    const handleRetry = () => {
        if (!errorState) return;
        void sendPrompt(errorState.lastPrompt, false);
    };

    return (
        <Card className="flex min-h-[520px] flex-1 flex-col overflow-hidden p-4 sm:p-5">
            {/* Header / Toolbar */}
            <div className="mb-4 flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
                <SegmentedTabs
                    options={TASK_TYPE_OPTIONS}
                    value={taskType}
                    onChange={setTaskType}
                    ariaLabel="Chọn chức năng hỏi đáp AI"
                />

                {messages.length > 0 && (
                    <Button
                        type="button"
                        onClick={handleNewConversation}
                        variant="ghost"
                        size="sm"
                        className="h-8 text-xs text-muted-foreground hover:text-foreground"
                    >
                        <RotateCcw className="h-3.5 w-3.5" />
                        Cuộc trò chuyện mới
                    </Button>
                )}
            </div>

            {/* Error Alert Banner */}
            {errorState && (
                <InlineAlert
                    variant="destructive"
                    title="Gửi yêu cầu thất bại"
                    message={errorState.message}
                    actionLabel="Thử lại"
                    onAction={handleRetry}
                    onDismiss={() => setErrorState(null)}
                    className="mb-4 shrink-0"
                />
            )}

            {/* Chat List */}
            <div className="mb-4 min-h-0 flex-1 space-y-4 overflow-y-auto pr-1 scroll-smooth">
                {messages.length === 0 ? (
                    <div className="flex h-full items-center justify-center py-8">
                        <StateMessage
                            variant="empty"
                            compact
                            icon={
                                taskType === "syntax_check_llm" ? (
                                    <Code className="h-6 w-6 text-primary" />
                                ) : (
                                    <Lightbulb className="h-6 w-6 text-warning" />
                                )
                            }
                            title={
                                taskType === "syntax_check_llm"
                                    ? "Chế độ kiểm tra cú pháp"
                                    : "Chế độ giải bài toán"
                            }
                            description="Nhập đoạn mã nguồn hoặc câu hỏi thuật toán của bạn bên dưới để bắt đầu phân tích cùng trợ lý AI."
                            className="w-full max-w-md border-none bg-transparent"
                        />
                    </div>
                ) : (
                    messages.map((message) => (
                        <div
                            key={message.id}
                            className={`flex ${
                                message.role === "user"
                                    ? "justify-end"
                                    : "justify-start"
                            }`}
                        >
                            <div
                                className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap break-words shadow-sm ${
                                    message.role === "user"
                                        ? "rounded-br-sm bg-primary text-primary-foreground"
                                        : "rounded-bl-sm border border-border bg-surface-subtle text-foreground"
                                }`}
                            >
                                <div>{message.content}</div>

                                {message.role === "assistant" &&
                                    (message.modelUsed ||
                                        message.processingTimeMs !==
                                            undefined) && (
                                        <div className="mt-2 flex flex-wrap items-center gap-3 border-t border-border/70 pt-2 text-[11px] font-medium text-muted-foreground">
                                            {message.modelUsed && (
                                                <span className="inline-flex items-center gap-1">
                                                    <Bot className="h-3 w-3" />
                                                    {message.modelUsed}
                                                </span>
                                            )}
                                            {message.processingTimeMs !==
                                                undefined && (
                                                <span className="inline-flex items-center gap-1">
                                                    <Clock className="h-3 w-3" />
                                                    {message.processingTimeMs.toFixed(
                                                        2,
                                                    )}{" "}
                                                    ms
                                                </span>
                                            )}
                                        </div>
                                    )}
                            </div>
                        </div>
                    ))
                )}

                {loading && (
                    <div className="flex justify-start">
                        <div className="flex items-center gap-2 rounded-2xl rounded-bl-sm border border-border bg-surface-subtle px-4 py-3 text-foreground shadow-sm">
                            <Loader2 className="h-4 w-4 animate-spin text-primary" />
                            <span className="text-xs font-medium text-muted-foreground">
                                Đang phân tích...
                            </span>
                        </div>
                    </div>
                )}
            </div>

            {/* Input Area */}
            <div className="mt-auto flex shrink-0 gap-2 pt-2">
                <Input
                    placeholder={
                        taskType === "syntax_check_llm"
                            ? "Nhập đoạn mã nguồn cần kiểm tra..."
                            : "Nhập đề bài hoặc câu hỏi thuật toán..."
                    }
                    aria-label="Nội dung gửi tới trợ lý AI"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => {
                        if (e.key === "Enter" && !e.shiftKey) {
                            e.preventDefault();
                            handleSendMessage();
                        }
                    }}
                    disabled={loading}
                    className="h-10 flex-1 rounded-lg"
                />
                <Button
                    type="button"
                    variant="brand"
                    onClick={handleSendMessage}
                    disabled={loading || !input.trim()}
                    aria-label="Gửi tin nhắn"
                    className="h-10 shrink-0 rounded-lg px-4"
                >
                    <Send className="h-4 w-4" />
                    <span className="hidden sm:inline">Gửi</span>
                </Button>
            </div>
        </Card>
    );
}
