"use client";

import {
    ArrowRight,
    BookOpen,
    CheckCircle2,
    Cpu,
    Sparkles,
} from "lucide-react";
import { Button } from "../components/ui/button";
import { Badge } from "../components/ui/badge";
import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
} from "../components/ui/card";
import { PageContainer } from "./common";

interface IntroductionPageProps {
    onNavigate: (page: "checklist" | "problems" | "ai-helper") => void;
}

const FEATURES = [
    {
        icon: BookOpen,
        title: "Kho bài tập phong phú",
        description:
            "Duyệt, lọc theo chủ đề và quản lý hàng ngàn bài toán từ các nền tảng quen thuộc như Codeforces và LeetCode.",
    },
    {
        icon: CheckCircle2,
        title: "Danh sách luyện tập cá nhân",
        description:
            "Xây dựng lộ trình ôn tập riêng, cập nhật trạng thái hoàn thành và theo dõi tiến độ mỗi ngày.",
    },
    {
        icon: Cpu,
        title: "Trợ lý AI thông minh",
        description:
            "Kiểm tra cú pháp, tra cứu cơ sở tri thức và nhận gợi ý giải bài nhanh chóng ngay trong quá trình luyện tập.",
    },
];

const WORKFLOW_STEPS = [
    {
        step: "01",
        title: "Chọn bài tập phù hợp",
        description:
            "Tìm kiếm theo độ khó, nguồn đề hoặc chủ đề thuật toán bạn đang muốn cải thiện.",
    },
    {
        step: "02",
        title: "Lưu vào danh sách luyện tập",
        description:
            "Ghi chú mục tiêu và theo dõi các bài toán đang làm hoặc đã hoàn thành một cách trực quan.",
    },
    {
        step: "03",
        title: "Phân tích cùng Trợ lý AI",
        description:
            "Khi gặp khó khăn, hỏi Trợ lý AI để kiểm tra lỗi cú pháp hoặc tìm hướng tiếp cận tối ưu.",
    },
];

export default function IntroductionPage({
    onNavigate,
}: IntroductionPageProps) {
    return (
        <PageContainer className="space-y-12">
            {/* Hero */}
            <section className="rounded-2xl border border-border bg-card px-6 py-12 text-center shadow-sm sm:px-10 sm:py-16">
                <div className="mx-auto max-w-3xl space-y-6">
                    <Badge variant="info" className="mx-auto px-3 py-1">
                        <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                        Nền tảng học thuật toán thông minh
                    </Badge>

                    <h1 className="bg-gradient-to-r from-primary to-brand-accent bg-clip-text text-4xl font-extrabold tracking-tight text-transparent sm:text-5xl">
                        TwinLearn
                    </h1>

                    <p className="mx-auto max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
                        Nền tảng học lập trình thi đấu giúp bạn rèn luyện tư duy
                        thuật toán qua kho bài tập chọn lọc, danh sách luyện tập
                        cá nhân và trợ lý AI hỗ trợ tức thì.
                    </p>

                    <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                        <Button
                            type="button"
                            onClick={() => onNavigate("problems")}
                            variant="brand"
                            size="lg"
                            className="gap-2 rounded-xl font-semibold"
                        >
                            <span>Khám phá bài tập</span>
                            <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </Button>
                        <Button
                            type="button"
                            onClick={() => onNavigate("checklist")}
                            variant="outline"
                            size="lg"
                            className="rounded-xl"
                        >
                            Mở danh sách luyện tập
                        </Button>
                    </div>
                </div>
            </section>

            {/* Features */}
            <section className="space-y-6">
                <div className="space-y-1 text-center">
                    <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                        Tính năng nổi bật
                    </h2>
                    <p className="text-sm text-muted-foreground">
                        Mọi công cụ cần thiết để luyện tập thuật toán hiệu quả
                        tại một nơi duy nhất
                    </p>
                </div>

                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {FEATURES.map(({ icon: Icon, title, description }) => (
                        <Card
                            key={title}
                            className="transition-all hover:border-primary/40 hover:shadow-md"
                        >
                            <CardHeader className="space-y-4 pb-3">
                                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                                    <Icon
                                        className="h-5 w-5"
                                        aria-hidden="true"
                                    />
                                </div>
                                <CardTitle className="text-lg font-bold">
                                    {title}
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <p className="text-sm leading-relaxed text-muted-foreground">
                                    {description}
                                </p>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            </section>

            {/* Workflow Steps */}
            <section className="space-y-6">
                <div className="space-y-1 text-center">
                    <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                        Lộ trình học tập gợi ý
                    </h2>
                    <p className="text-sm text-muted-foreground">
                        Ba bước đơn giản giúp duy trì thói quen luyện tập mỗi
                        ngày
                    </p>
                </div>

                <div className="grid gap-5 md:grid-cols-3">
                    {WORKFLOW_STEPS.map(({ step, title, description }) => (
                        <Card key={step} className="bg-surface-subtle/40">
                            <CardHeader className="space-y-3 pb-3">
                                <span className="inline-flex w-fit rounded-lg bg-primary/10 px-2.5 py-1 text-xs font-bold tracking-wide text-primary">
                                    Bước {step}
                                </span>
                                <CardTitle className="text-base font-bold">
                                    {title}
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <p className="text-sm leading-relaxed text-muted-foreground">
                                    {description}
                                </p>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            </section>

            {/* CTA Banner */}
            <section className="rounded-2xl bg-gradient-to-r from-primary to-brand-accent px-6 py-10 text-center text-primary-foreground shadow-md sm:px-10 sm:py-12">
                <div className="mx-auto max-w-2xl space-y-5">
                    <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
                        Sẵn sàng bắt đầu luyện tập?
                    </h2>
                    <p className="text-sm leading-relaxed text-primary-foreground/90 sm:text-base">
                        Khám phá kho bài tập ngay hôm nay hoặc thử đặt câu hỏi
                        cho Trợ lý AI để tối ưu hóa quá trình học tập của bạn.
                    </p>
                    <div className="flex flex-wrap justify-center gap-3 pt-1">
                        <Button
                            type="button"
                            onClick={() => onNavigate("problems")}
                            size="lg"
                            className="gap-2 rounded-xl bg-card font-semibold text-foreground shadow-sm hover:bg-card/90"
                        >
                            <span>Bắt đầu ngay</span>
                            <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </Button>
                        <Button
                            type="button"
                            onClick={() => onNavigate("ai-helper")}
                            size="lg"
                            variant="outline"
                            className="rounded-xl border-primary-foreground/30 bg-transparent text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground"
                        >
                            Mở Trợ lý AI
                        </Button>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="border-t border-border pt-6 text-center text-sm text-muted-foreground">
                © 2025 TwinLearn · Phát triển bởi Đặng Nguyên, Vinh Khánh, Quốc
                Cường.
            </footer>
        </PageContainer>
    );
}
