"use client";

import { useState } from "react";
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

const SOLVER_MODE_OPTIONS: SegmentedTabOption<SolverMode>[] = [
    {
        value: "guide",
        label: "Hướng dẫn",
        icon: <BookOpen className="h-4 w-4" />,
    },
    {
        value: "practice",
        label: "Tự luyện",
        icon: <Puzzle className="h-4 w-4" />,
    },
];

export default function KbSolverSection() {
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
                title="Đang tải dữ liệu Cơ sở tri thức..."
                description="Vui lòng chờ trong giây lát."
            />
        );
    }

    if (isErrorMeta || !kbData) {
        return (
            <StateMessage
                variant="error"
                title="Không thể tải dữ liệu Cơ sở tri thức"
                description="Đã xảy ra lỗi khi kết nối máy chủ. Vui lòng thử lại."
                actionLabel="Thử lại"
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
                        options={SOLVER_MODE_OPTIONS}
                        value={mode}
                        onChange={(nextMode) => {
                            setMode(nextMode);
                            resetSolver();
                        }}
                        ariaLabel="Chọn chế độ học giải thuật"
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
                    title="Bắt đầu khám phá giải thuật"
                    description="Chọn một bài toán mẫu ở phía trên, hoặc tự chọn dữ liệu đầu vào và mục tiêu đầu ra để hệ thống Cơ sở tri thức hỗ trợ bạn."
                    className="flex-1"
                />
            )}
        </div>
    );
}
