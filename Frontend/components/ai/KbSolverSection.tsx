"use client";

import { useState, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { BookOpen, Puzzle } from "lucide-react";
import { Card } from "../ui/card";
import {
    SegmentedTabs,
    StateMessage,
    type SegmentedTabOption,
} from "../common";

import { useSolverData } from "../../hooks/useMetadata";
import { useKbSolver } from "../../hooks/useAiHelper";
import type { Step } from "../../lib/types";

import KbSolverHeader from "./KbSolverHeader";
import SolverModeGuide from "./SolverModeGuide";
import SolverModePractice from "./SolverModePractice";

type SolverMode = "guide" | "practice";

export default function KbSolverSection() {
    const { t } = useTranslation();

    const solverModeOptions = useMemo<SegmentedTabOption<SolverMode>[]>(
        () => [
            {
                value: "guide",
                label: t("ai.kbSolver.guideMode"),
                icon: <BookOpen className="h-4 w-4" />,
            },
            {
                value: "practice",
                label: t("ai.kbSolver.practiceMode"),
                icon: <Puzzle className="h-4 w-4" />,
            },
        ],
        [t],
    );
    const {
        data: kbData,
        isLoading: isLoadingMeta,
        isError: isErrorMeta,
        refetch: refetchMeta,
    } = useSolverData();
    const {
        mutate: callSolver,
        data: aiResult,
        isPending: isAnalyzing,
        reset: resetSolver,
    } = useKbSolver();

    const [selectedProblemId, setSelectedProblemId] = useState<string>("");
    const [selectedInputs, setSelectedInputs] = useState<string[]>([]);
    const [selectedOutputId, setSelectedOutputId] = useState<string>("");
    const [mode, setMode] = useState<SolverMode>("guide");
    const [userPipeline, setUserPipeline] = useState<Step[]>([]);

    const handleProblemChange = (probId: string) => {
        setSelectedProblemId(probId);
        resetSolver();
        setUserPipeline([]);

        if (!kbData || !probId) {
            setSelectedInputs([]);
            setSelectedOutputId("");
            return;
        }

        const problem = kbData.problems.find((p) => p.id === probId);
        if (problem) {
            setSelectedInputs(problem.inputIds.map((item) => item.id));
            setSelectedOutputId(problem.outputId);
        }
    };

    const handleAddInput = (id: string) => {
        if (!id) return;
        if (!selectedInputs.includes(id)) {
            setSelectedInputs((prev) => [...prev, id]);
        }
        setSelectedProblemId("");
        resetSolver();
    };

    const handleRemoveInput = (idToRemove: string) => {
        setSelectedInputs((prev) => prev.filter((id) => id !== idToRemove));
        setSelectedProblemId("");
        resetSolver();
    };

    const handleOutputChange = (id: string) => {
        setSelectedOutputId(id);
        setSelectedProblemId("");
        resetSolver();
    };

    const handleAutoSolve = () => {
        if (selectedInputs.length === 0 || !selectedOutputId) return;
        callSolver({
            type: 1,
            initial_state: selectedInputs,
            goal: selectedOutputId,
            steps: [],
        });
    };

    const handleValidate = () => {
        if (selectedInputs.length === 0 || !selectedOutputId) return;
        callSolver({
            type: 2,
            initial_state: selectedInputs,
            goal: selectedOutputId,
            steps: userPipeline.map((s) => s.id),
        });
    };

    if (isLoadingMeta) {
        return (
            <StateMessage
                variant="loading"
                title={t("ai.kbSolver.loadingTitle")}
                description={t("ai.kbSolver.loadingDesc")}
            />
        );
    }

    if (isErrorMeta || !kbData) {
        return (
            <StateMessage
                variant="error"
                title={t("ai.kbSolver.errorTitle")}
                description={t("ai.kbSolver.errorDesc")}
                actionLabel={t("common.retry")}
                onAction={() => {
                    void refetchMeta();
                }}
            />
        );
    }

    return (
        <div className="flex min-h-0 flex-1 flex-col gap-5">
            <KbSolverHeader
                kbData={kbData}
                selectedProblemId={selectedProblemId}
                selectedInputs={selectedInputs}
                selectedOutputId={selectedOutputId}
                onProblemChange={handleProblemChange}
                onAddInput={handleAddInput}
                onRemoveInput={handleRemoveInput}
                onOutputChange={handleOutputChange}
            />

            {selectedInputs.length > 0 && selectedOutputId ? (
                <div className="flex min-h-0 flex-1 flex-col gap-3">
                    <SegmentedTabs
                        options={solverModeOptions}
                        value={mode}
                        onChange={(nextMode) => {
                            setMode(nextMode);
                            resetSolver();
                        }}
                        ariaLabel={t("ai.kbSolver.modeLabel")}
                        className="w-fit"
                    />

                    <Card className="flex min-h-[420px] flex-1 flex-col overflow-hidden">
                        {mode === "guide" ? (
                            <SolverModeGuide
                                selectedProblemId={selectedProblemId}
                                selectedInputs={selectedInputs}
                                selectedOutputId={selectedOutputId}
                                kbData={kbData}
                                aiResult={aiResult}
                                isAnalyzing={isAnalyzing}
                                onAutoSolve={handleAutoSolve}
                            />
                        ) : (
                            <SolverModePractice
                                kbData={kbData}
                                userPipeline={userPipeline}
                                setUserPipeline={setUserPipeline}
                                aiResult={aiResult}
                                isAnalyzing={isAnalyzing}
                                onValidate={handleValidate}
                                onReset={resetSolver}
                            />
                        )}
                    </Card>
                </div>
            ) : (
                <StateMessage
                    variant="empty"
                    icon={<Puzzle className="h-6 w-6" />}
                    title={t("ai.modes.kb_solver.title")}
                    description={t("ai.kbSolver.header.problemHint")}
                    className="flex-1"
                />
            )}
        </div>
    );
}
