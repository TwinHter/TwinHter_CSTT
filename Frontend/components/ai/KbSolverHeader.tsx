"use client";

import { useTranslation } from "react-i18next";
import { BookOpen, CheckCircle2, Tag, X } from "lucide-react";
import { Card } from "../ui/card";
import { NativeSelect } from "../common";
import type { SolverData } from "../../lib/types";

interface KbSolverHeaderProps {
    kbData: SolverData | undefined;
    selectedProblemId: string;
    selectedInputs: string[];
    selectedOutputId: string;
    onProblemChange: (id: string) => void;
    onAddInput: (id: string) => void;
    onRemoveInput: (id: string) => void;
    onOutputChange: (id: string) => void;
}

export default function KbSolverHeader({
    kbData,
    selectedProblemId,
    selectedInputs,
    selectedOutputId,
    onProblemChange,
    onAddInput,
    onRemoveInput,
    onOutputChange,
}: KbSolverHeaderProps) {
    const { t } = useTranslation();

    if (!kbData) return null;

    const getInputLabel = (id: string) => {
        return kbData.inputTypes.find((i) => i.id === id)?.label || id;
    };

    return (
        <Card className="shrink-0 p-4 sm:p-5">
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:gap-6">
                {/* COL 1: CHỌN BÀI TOÁN */}
                <div className="border-b border-border pb-4 lg:col-span-3 lg:border-b-0 lg:border-r lg:pb-0 lg:pr-5">
                    <label
                        htmlFor="kb-problem-select"
                        className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-foreground"
                    >
                        <BookOpen className="h-3.5 w-3.5 text-primary" />
                        {t("ai.kbSolver.header.problemStep")}
                    </label>
                    <NativeSelect
                        id="kb-problem-select"
                        value={selectedProblemId}
                        onChange={(e) => onProblemChange(e.target.value)}
                    >
                        <option value="">
                            -- {t("ai.kbSolver.header.customOption")} --
                        </option>
                        {kbData.problems.map((p) => (
                            <option key={p.id} value={p.id}>
                                {p.title}
                            </option>
                        ))}
                    </NativeSelect>
                    <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                        {t("ai.kbSolver.header.problemHint")}
                    </p>
                </div>

                {/* COL 2: INPUT TAGS */}
                <div className="border-b border-border pb-4 lg:col-span-6 lg:border-b-0 lg:pb-0">
                    <label
                        htmlFor="kb-add-input-select"
                        className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-foreground"
                    >
                        <Tag className="h-3.5 w-3.5 text-info" />
                        {t("ai.kbSolver.header.inputsStep")}
                    </label>

                    <div className="mb-2.5 flex min-h-[42px] flex-wrap items-center gap-2 rounded-lg border border-border bg-surface-subtle p-2">
                        {selectedInputs.length === 0 && (
                            <span className="pl-1 text-xs italic text-muted-foreground">
                                {t("ai.kbSolver.header.noInputs")}
                            </span>
                        )}

                        {selectedInputs.map((inputId) => (
                            <span
                                key={inputId}
                                className="inline-flex items-center gap-1 rounded-full border border-primary/30 bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary"
                            >
                                {getInputLabel(inputId)}
                                <button
                                    type="button"
                                    onClick={() => onRemoveInput(inputId)}
                                    aria-label={`${t("common.delete")} ${getInputLabel(inputId)}`}
                                    className="rounded-full p-0.5 text-primary transition-colors hover:bg-primary/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                >
                                    <X className="h-3 w-3" />
                                </button>
                            </span>
                        ))}
                    </div>

                    <NativeSelect
                        id="kb-add-input-select"
                        className="text-xs"
                        value=""
                        onChange={(e) => onAddInput(e.target.value)}
                    >
                        <option value="">
                            + {t("ai.kbSolver.header.addInputPlaceholder")}
                        </option>
                        {kbData.inputTypes
                            .filter((i) => !selectedInputs.includes(i.id))
                            .map((i) => (
                                <option key={i.id} value={i.id}>
                                    {i.label}
                                </option>
                            ))}
                    </NativeSelect>
                </div>

                {/* COL 3: OUTPUT */}
                <div className="lg:col-span-3 lg:border-l lg:border-border lg:pl-5">
                    <label
                        htmlFor="kb-output-select"
                        className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-foreground"
                    >
                        <CheckCircle2 className="h-3.5 w-3.5 text-success" />
                        {t("ai.kbSolver.header.outputStep")}
                    </label>
                    <NativeSelect
                        id="kb-output-select"
                        value={selectedOutputId}
                        onChange={(e) => onOutputChange(e.target.value)}
                    >
                        <option value="">
                            -- {t("ai.kbSolver.header.selectOutputPlaceholder")}{" "}
                            --
                        </option>
                        {kbData.outputTypes.map((o) => (
                            <option key={o.id} value={o.id}>
                                {o.label}
                            </option>
                        ))}
                    </NativeSelect>
                </div>
            </div>
        </Card>
    );
}
