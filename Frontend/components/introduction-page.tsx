"use client";

import { useTranslation } from "react-i18next";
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

export default function IntroductionPage({
    onNavigate,
}: IntroductionPageProps) {
    const { t } = useTranslation();

    const features = [
        {
            key: "problems",
            icon: BookOpen,
            title: t("intro.features.problems.title"),
            description: t("intro.features.problems.desc"),
        },
        {
            key: "checklist",
            icon: CheckCircle2,
            title: t("intro.features.checklist.title"),
            description: t("intro.features.checklist.desc"),
        },
        {
            key: "ai",
            icon: Cpu,
            title: t("intro.features.ai.title"),
            description: t("intro.features.ai.desc"),
        },
    ];

    const workflowSteps = [
        {
            step: "01",
            title: t("intro.steps.step1.title"),
            description: t("intro.steps.step1.desc"),
        },
        {
            step: "02",
            title: t("intro.steps.step2.title"),
            description: t("intro.steps.step2.desc"),
        },
        {
            step: "03",
            title: t("intro.steps.step3.title"),
            description: t("intro.steps.step3.desc"),
        },
    ];

    return (
        <PageContainer className="space-y-12">
            {/* Hero */}
            <section className="rounded-2xl border border-border bg-card px-6 py-12 text-center shadow-sm sm:px-10 sm:py-16">
                <div className="mx-auto max-w-3xl space-y-6">
                    <Badge variant="info" className="mx-auto px-3 py-1">
                        <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                        {t("intro.badge")}
                    </Badge>

                    <h1 className="bg-gradient-to-r from-primary to-brand-accent bg-clip-text text-4xl font-extrabold tracking-tight text-transparent sm:text-5xl">
                        {t("intro.heroTitle")}
                    </h1>

                    <p className="mx-auto max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
                        {t("intro.heroSubtitle")}
                    </p>

                    <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                        <Button
                            type="button"
                            onClick={() => onNavigate("problems")}
                            variant="brand"
                            size="lg"
                            className="gap-2 rounded-xl font-semibold"
                        >
                            <span>{t("intro.exploreProblems")}</span>
                            <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </Button>
                        <Button
                            type="button"
                            onClick={() => onNavigate("checklist")}
                            variant="outline"
                            size="lg"
                            className="rounded-xl"
                        >
                            {t("intro.openChecklist")}
                        </Button>
                    </div>
                </div>
            </section>

            {/* Features */}
            <section className="space-y-6">
                <div className="space-y-1 text-center">
                    <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                        {t("intro.featuresTitle")}
                    </h2>
                    <p className="text-sm text-muted-foreground">
                        {t("intro.featuresSubtitle")}
                    </p>
                </div>

                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {features.map(({ key, icon: Icon, title, description }) => (
                        <Card
                            key={key}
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
                        {t("intro.workflowTitle")}
                    </h2>
                    <p className="text-sm text-muted-foreground">
                        {t("intro.workflowSubtitle")}
                    </p>
                </div>

                <div className="grid gap-5 md:grid-cols-3">
                    {workflowSteps.map(({ step, title, description }) => (
                        <Card key={step} className="bg-surface-subtle/40">
                            <CardHeader className="space-y-3 pb-3">
                                <span className="inline-flex w-fit rounded-lg bg-primary/10 px-2.5 py-1 text-xs font-bold tracking-wide text-primary">
                                    {t("ai.kbSolver.guide.stepLabel", { step })}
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
                        {t("intro.ctaTitle")}
                    </h2>
                    <p className="text-sm leading-relaxed text-primary-foreground/90 sm:text-base">
                        {t("intro.ctaSubtitle")}
                    </p>
                    <div className="flex flex-wrap justify-center gap-3 pt-1">
                        <Button
                            type="button"
                            onClick={() => onNavigate("problems")}
                            size="lg"
                            className="gap-2 rounded-xl bg-card font-semibold text-foreground shadow-sm hover:bg-card/90"
                        >
                            <span>{t("intro.ctaButton")}</span>
                            <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </Button>
                        <Button
                            type="button"
                            onClick={() => onNavigate("ai-helper")}
                            size="lg"
                            variant="outline"
                            className="rounded-xl border-primary-foreground/30 bg-transparent text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground"
                        >
                            {t("problemDetail.askAi")}
                        </Button>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="border-t border-border pt-6 text-center text-sm text-muted-foreground">
                © 2025 {t("nav.brand")} · Đặng Nguyên, Vinh Khánh, Quốc Cường.
            </footer>
        </PageContainer>
    );
}
