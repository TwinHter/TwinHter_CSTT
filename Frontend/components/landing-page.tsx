import type { MouseEvent } from "react";
import { useTranslation } from "react-i18next";
import {
    ArrowRight,
    BookOpen,
    Bot,
    CheckCircle2,
    Cpu,
    ListChecks,
    Sparkles,
    Terminal,
} from "lucide-react";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "./ui/card";
import {
    CodeBlock,
    DifficultyBadge,
    LanguageToggle,
    ProgressBar,
    ThemeToggle,
} from "./common";

export interface LandingPageProps {
    onOpenAuth: (mode: "login" | "register") => void;
}

const PREVIEW_CODE = `int l = 0, r = n - 1, ans = -1;
while (l <= r) {
    int mid = l + (r - l) / 2;
    if (check(mid)) { ans = mid; r = mid - 1; }
    else l = mid + 1;
}`;

export default function LandingPage({ onOpenAuth }: LandingPageProps) {
    const { t } = useTranslation();

    const handleSmoothScroll = (
        event: MouseEvent<HTMLAnchorElement>,
        sectionId: string
    ) => {
        const target = document.getElementById(sectionId);
        if (!target) return;
        event.preventDefault();
        target.scrollIntoView({ behavior: "smooth", block: "start" });
    };

    const navLinks = [
        { id: "features", label: t("landing.nav.features") },
        { id: "ai-engine", label: t("landing.nav.aiEngine") },
        { id: "how-it-works", label: t("landing.nav.howItWorks") },
    ] as const;

    const heroHighlights = [
        t("landing.hero.highlights.problemBank"),
        t("landing.hero.highlights.hybridAi"),
        t("landing.hero.highlights.bilingualTheme"),
    ];

    const coreFeatures = [
        {
            key: "problemBank",
            icon: BookOpen,
            iconClassName: "bg-primary/10 text-primary",
            title: t("landing.features.cards.problemBank.title"),
            description: t("landing.features.cards.problemBank.desc"),
        },
        {
            key: "checklist",
            icon: ListChecks,
            iconClassName: "bg-success/15 text-success",
            title: t("landing.features.cards.checklist.title"),
            description: t("landing.features.cards.checklist.desc"),
        },
        {
            key: "hybridAi",
            icon: Cpu,
            iconClassName: "bg-info/15 text-info",
            title: t("landing.features.cards.hybridAi.title"),
            description: t("landing.features.cards.hybridAi.desc"),
        },
    ] as const;

    const llmBullets = [
        t("landing.aiEngine.llm.points.chat"),
        t("landing.aiEngine.llm.points.hints"),
        t("landing.aiEngine.llm.points.context"),
    ];

    const kbBullets = [
        t("landing.aiEngine.kb.points.syntax"),
        t("landing.aiEngine.kb.points.solver"),
        t("landing.aiEngine.kb.points.practice"),
    ];

    const steps = [
        {
            number: "01",
            title: t("landing.howItWorks.steps.step1.title"),
            description: t("landing.howItWorks.steps.step1.desc"),
        },
        {
            number: "02",
            title: t("landing.howItWorks.steps.step2.title"),
            description: t("landing.howItWorks.steps.step2.desc"),
        },
        {
            number: "03",
            title: t("landing.howItWorks.steps.step3.title"),
            description: t("landing.howItWorks.steps.step3.desc"),
        },
    ] as const;

    return (
        <div
            id="top"
            className="min-h-screen bg-background text-foreground selection:bg-primary/20"
        >
            {/* Sticky Top Header */}
            <header className="sticky top-0 z-30 border-b border-border bg-card/85 backdrop-blur-md">
                <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
                    <a
                        href="#top"
                        onClick={(e) => handleSmoothScroll(e, "top")}
                        className="flex shrink-0 items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                    >
                        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-brand-accent text-primary-foreground shadow-sm">
                            <BookOpen className="h-5 w-5" aria-hidden="true" />
                        </div>
                        <span className="text-lg font-bold tracking-tight text-foreground">
                            {t("nav.brand")}
                        </span>
                    </a>

                    <nav
                        aria-label={t("landing.nav.ariaLabel")}
                        className="hidden items-center gap-6 md:flex"
                    >
                        {navLinks.map((link) => (
                            <a
                                key={link.id}
                                href={`#${link.id}`}
                                onClick={(e) => handleSmoothScroll(e, link.id)}
                                className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-md px-1 py-0.5"
                            >
                                {link.label}
                            </a>
                        ))}
                    </nav>

                    <div className="flex items-center gap-2">
                        <LanguageToggle size="sm" className="h-9" />
                        <ThemeToggle size="icon" className="h-9 w-9 rounded-lg" />
                        <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => onOpenAuth("login")}
                            className="hidden sm:inline-flex"
                        >
                            {t("landing.nav.signIn")}
                        </Button>
                        <Button
                            type="button"
                            variant="brand"
                            size="sm"
                            onClick={() => onOpenAuth("register")}
                            className="rounded-lg font-semibold"
                        >
                            {t("landing.nav.getStarted")}
                        </Button>
                    </div>
                </div>
            </header>

            <main>
                {/* Hero Section */}
                <section className="relative overflow-hidden border-b border-border/60">
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -top-28 -left-24 h-96 w-96 rounded-full bg-primary/5 blur-3xl"
                    />
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -right-24 -bottom-28 h-96 w-96 rounded-full bg-brand-accent/5 blur-3xl"
                    />

                    <div className="relative mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
                        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
                            {/* Left Copy */}
                            <div className="space-y-6 lg:col-span-7">
                                <Badge
                                    variant="info"
                                    className="px-3 py-1 text-xs font-semibold"
                                >
                                    <Sparkles
                                        className="h-3.5 w-3.5"
                                        aria-hidden="true"
                                    />
                                    {t("landing.hero.eyebrow")}
                                </Badge>

                                <h1 className="text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl lg:leading-[1.12]">
                                    {t("landing.hero.titleStart")}{" "}
                                    <span className="bg-gradient-to-r from-primary to-brand-accent bg-clip-text text-transparent">
                                        {t("landing.hero.titleHighlight")}
                                    </span>
                                </h1>

                                <p className="max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
                                    {t("landing.hero.subtitle")}
                                </p>

                                <div className="flex flex-wrap items-center gap-3 pt-1">
                                    <Button
                                        type="button"
                                        variant="brand"
                                        size="lg"
                                        onClick={() => onOpenAuth("register")}
                                        className="gap-2 rounded-xl font-semibold"
                                    >
                                        <span>
                                            {t("landing.hero.primaryCta")}
                                        </span>
                                        <ArrowRight
                                            className="h-4 w-4"
                                            aria-hidden="true"
                                        />
                                    </Button>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="lg"
                                        onClick={() => onOpenAuth("login")}
                                        className="rounded-xl"
                                    >
                                        {t("landing.hero.secondaryCta")}
                                    </Button>
                                </div>

                                <ul className="grid gap-2.5 pt-2 sm:grid-cols-3">
                                    {heroHighlights.map((item) => (
                                        <li
                                            key={item}
                                            className="flex items-start gap-2 text-xs font-medium text-muted-foreground sm:text-sm"
                                        >
                                            <CheckCircle2
                                                className="mt-0.5 h-4 w-4 shrink-0 text-success"
                                                aria-hidden="true"
                                            />
                                            <span>{item}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>

                            {/* Right Interactive-Looking Static Product Preview */}
                            <div className="min-w-0 lg:col-span-5">
                                <Card className="overflow-hidden border-border bg-card shadow-xl">
                                    <CardHeader className="border-b border-border bg-surface-subtle/60 px-5 py-3.5">
                                        <div className="flex items-center justify-between gap-3">
                                            <div className="flex min-w-0 items-center gap-2">
                                                <span
                                                    aria-hidden="true"
                                                    className="h-2.5 w-2.5 rounded-full bg-primary"
                                                />
                                                <span className="truncate text-xs font-semibold text-foreground">
                                                    {t(
                                                        "landing.preview.headerTitle"
                                                    )}
                                                </span>
                                            </div>
                                            <Badge variant="success">
                                                {t(
                                                    "landing.preview.statusBadge"
                                                )}
                                            </Badge>
                                        </div>
                                    </CardHeader>

                                    <CardContent className="space-y-4 p-5">
                                        {/* Mini Problem Row */}
                                        <div className="rounded-xl border border-border bg-surface-subtle/50 p-3.5">
                                            <div className="flex items-start justify-between gap-2">
                                                <div className="min-w-0 space-y-1">
                                                    <p className="truncate text-sm font-bold text-foreground">
                                                        {t(
                                                            "landing.preview.problemTitle"
                                                        )}
                                                    </p>
                                                    <p className="text-xs text-muted-foreground">
                                                        {t(
                                                            "landing.preview.problemMeta"
                                                        )}
                                                    </p>
                                                </div>
                                                <DifficultyBadge
                                                    difficulty={1200}
                                                />
                                            </div>
                                            <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                                                <Badge variant="neutral">
                                                    {t(
                                                        "landing.preview.tagBinarySearch"
                                                    )}
                                                </Badge>
                                                <Badge variant="neutral">
                                                    {t(
                                                        "landing.preview.tagGreedy"
                                                    )}
                                                </Badge>
                                            </div>
                                        </div>

                                        {/* Practice Progress */}
                                        <ProgressBar
                                            value={75}
                                            label={t(
                                                "landing.preview.progressLabel"
                                            )}
                                            meta={t(
                                                "landing.preview.progressMeta"
                                            )}
                                            variant="success"
                                            showPercent
                                        />

                                        {/* Compact Code Block */}
                                        <CodeBlock
                                            title="binary_search.cpp"
                                            code={PREVIEW_CODE}
                                            copyable={false}
                                            preClassName="p-3 text-xs sm:text-xs"
                                        />

                                        {/* AI Hint Chip */}
                                        <div className="flex items-start gap-2.5 rounded-xl border border-info/30 bg-info/10 px-3.5 py-2.5 text-xs leading-relaxed text-foreground">
                                            <Sparkles
                                                className="mt-0.5 h-4 w-4 shrink-0 text-info"
                                                aria-hidden="true"
                                            />
                                            <div className="min-w-0">
                                                <span className="font-semibold text-info">
                                                    {t(
                                                        "landing.preview.aiHintLabel"
                                                    )}
                                                    :{" "}
                                                </span>
                                                <span className="text-muted-foreground">
                                                    {t(
                                                        "landing.preview.aiHintBody"
                                                    )}
                                                </span>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Core Features */}
                <section
                    id="features"
                    className="scroll-mt-20 mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8"
                >
                    <div className="mx-auto max-w-2xl space-y-2 text-center">
                        <Badge variant="neutral">
                            {t("landing.features.eyebrow")}
                        </Badge>
                        <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                            {t("landing.features.title")}
                        </h2>
                        <p className="text-sm text-muted-foreground sm:text-base">
                            {t("landing.features.subtitle")}
                        </p>
                    </div>

                    <div className="mt-10 grid gap-6 md:grid-cols-3">
                        {coreFeatures.map((feature) => {
                            const Icon = feature.icon;
                            return (
                                <Card
                                    key={feature.key}
                                    className="transition-colors hover:border-primary/40"
                                >
                                    <CardHeader className="space-y-3">
                                        <div
                                            className={`flex h-11 w-11 items-center justify-center rounded-xl ${feature.iconClassName}`}
                                        >
                                            <Icon
                                                className="h-5 w-5"
                                                aria-hidden="true"
                                            />
                                        </div>
                                        <CardTitle className="text-lg">
                                            {feature.title}
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <p className="text-sm leading-relaxed text-muted-foreground">
                                            {feature.description}
                                        </p>
                                    </CardContent>
                                </Card>
                            );
                        })}
                    </div>
                </section>

                {/* Hybrid AI Highlight */}
                <section
                    id="ai-engine"
                    className="scroll-mt-20 border-y border-border/60 bg-surface-subtle/40"
                >
                    <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
                        <div className="mx-auto max-w-2xl space-y-2 text-center">
                            <Badge variant="info">
                                {t("landing.aiEngine.eyebrow")}
                            </Badge>
                            <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                                {t("landing.aiEngine.title")}
                            </h2>
                            <p className="text-sm text-muted-foreground sm:text-base">
                                {t("landing.aiEngine.subtitle")}
                            </p>
                        </div>

                        <div className="mt-10 grid gap-6 lg:grid-cols-2">
                            {/* LLM Assistant Card */}
                            <Card className="border-border bg-card">
                                <CardHeader className="space-y-3">
                                    <div className="flex items-center justify-between gap-3">
                                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                                            <Bot
                                                className="h-5 w-5"
                                                aria-hidden="true"
                                            />
                                        </div>
                                        <Badge variant="info">
                                            {t("landing.aiEngine.llm.badge")}
                                        </Badge>
                                    </div>
                                    <CardTitle className="text-xl">
                                        {t("landing.aiEngine.llm.title")}
                                    </CardTitle>
                                    <CardDescription className="leading-relaxed">
                                        {t("landing.aiEngine.llm.desc")}
                                    </CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <ul className="space-y-3">
                                        {llmBullets.map((point) => (
                                            <li
                                                key={point}
                                                className="flex items-start gap-2.5 text-sm text-foreground"
                                            >
                                                <CheckCircle2
                                                    className="mt-0.5 h-4 w-4 shrink-0 text-primary"
                                                    aria-hidden="true"
                                                />
                                                <span>{point}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </CardContent>
                            </Card>

                            {/* Rule-Based Knowledge Base Card */}
                            <Card className="border-border bg-card">
                                <CardHeader className="space-y-3">
                                    <div className="flex items-center justify-between gap-3">
                                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-success/15 text-success">
                                            <Terminal
                                                className="h-5 w-5"
                                                aria-hidden="true"
                                            />
                                        </div>
                                        <Badge variant="success">
                                            {t("landing.aiEngine.kb.badge")}
                                        </Badge>
                                    </div>
                                    <CardTitle className="text-xl">
                                        {t("landing.aiEngine.kb.title")}
                                    </CardTitle>
                                    <CardDescription className="leading-relaxed">
                                        {t("landing.aiEngine.kb.desc")}
                                    </CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <ul className="space-y-3">
                                        {kbBullets.map((point) => (
                                            <li
                                                key={point}
                                                className="flex items-start gap-2.5 text-sm text-foreground"
                                            >
                                                <CheckCircle2
                                                    className="mt-0.5 h-4 w-4 shrink-0 text-success"
                                                    aria-hidden="true"
                                                />
                                                <span>{point}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </CardContent>
                            </Card>
                        </div>
                    </div>
                </section>

                {/* How It Works */}
                <section
                    id="how-it-works"
                    className="scroll-mt-20 mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8"
                >
                    <div className="mx-auto max-w-2xl space-y-2 text-center">
                        <Badge variant="neutral">
                            {t("landing.howItWorks.eyebrow")}
                        </Badge>
                        <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                            {t("landing.howItWorks.title")}
                        </h2>
                        <p className="text-sm text-muted-foreground sm:text-base">
                            {t("landing.howItWorks.subtitle")}
                        </p>
                    </div>

                    <div className="mt-10 grid gap-6 md:grid-cols-3">
                        {steps.map((step) => (
                            <Card key={step.number} className="bg-card">
                                <CardHeader className="space-y-3">
                                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 font-mono text-sm font-bold text-primary">
                                        {step.number}
                                    </span>
                                    <CardTitle className="text-lg">
                                        {step.title}
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <p className="text-sm leading-relaxed text-muted-foreground">
                                        {step.description}
                                    </p>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                </section>

                {/* Bottom CTA Banner */}
                <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6 sm:pb-20 lg:px-8">
                    <Card className="relative overflow-hidden border-primary/20 bg-card shadow-md">
                        <div
                            aria-hidden="true"
                            className="pointer-events-none absolute -top-20 -right-20 h-64 w-64 rounded-full bg-primary/10 blur-3xl"
                        />
                        <CardContent className="relative flex flex-col items-center justify-between gap-6 p-8 text-center sm:p-10 md:flex-row md:text-left">
                            <div className="max-w-xl space-y-2">
                                <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                                    {t("landing.cta.title")}
                                </h2>
                                <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
                                    {t("landing.cta.subtitle")}
                                </p>
                            </div>
                            <div className="flex shrink-0 flex-wrap items-center justify-center gap-3">
                                <Button
                                    type="button"
                                    variant="brand"
                                    size="lg"
                                    onClick={() => onOpenAuth("register")}
                                    className="gap-2 rounded-xl font-semibold"
                                >
                                    <span>{t("landing.cta.primary")}</span>
                                    <ArrowRight
                                        className="h-4 w-4"
                                        aria-hidden="true"
                                    />
                                </Button>
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="lg"
                                    onClick={() => onOpenAuth("login")}
                                    className="rounded-xl"
                                >
                                    {t("landing.cta.secondary")}
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </section>
            </main>

            {/* Footer */}
            <footer className="border-t border-border bg-card/50">
                <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 text-sm text-muted-foreground sm:flex-row sm:px-6 lg:px-8">
                    <div className="flex items-center gap-2.5">
                        <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-brand-accent text-primary-foreground">
                            <BookOpen className="h-4 w-4" aria-hidden="true" />
                        </div>
                        <span className="font-semibold text-foreground">
                            {t("nav.brand")}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{t("landing.footer.tagline")}</span>
                    </div>

                    <p className="text-xs text-muted-foreground">
                        {t("landing.footer.copyright", {
                            year: new Date().getFullYear(),
                        })}
                    </p>
                </div>
            </footer>
        </div>
    );
}
