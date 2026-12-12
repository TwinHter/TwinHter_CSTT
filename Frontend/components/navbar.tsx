"use client";

import { History, User, Menu, Moon, Sun } from "lucide-react";
import { Button } from "../components/ui/button";
import { useState } from "react";
import SearchHistoryModal from "../components/search-history-modal";
import type { SearchHistory } from "../lib/types";
import useTheme from "../hooks/useTheme";
import {
    useSearchHistory,
    useDeleteHistoryItem,
} from "../hooks/useSearchHistory";

interface NavbarProps {
    history: SearchHistory[];
    sidebarOpen: boolean;
    onToggleSidebar: () => void;
}

export default function Navbar({ sidebarOpen, onToggleSidebar }: NavbarProps) {
    const { theme, toggle } = useTheme();
    const themeLabel = theme === "dark" ? "Bật chế độ sáng" : "Bật chế độ tối";
    const [showHistory, setShowHistory] = useState(false);
    const { data: historyData } = useSearchHistory();
    const deleteHistoryMutation = useDeleteHistoryItem();

    const handleDeleteHistory = (id: number) => {
        deleteHistoryMutation.mutate(id);
    };

    return (
        <nav className="sticky top-0 z-30 w-full bg-white/70 dark:bg-slate-900/70 backdrop-blur-xl border-b border-slate-200 dark:border-slate-800 shadow-[0_2px_10px_rgba(0,0,0,0.05)]">
            <div className="px-3 sm:px-6 py-3 flex items-center justify-between gap-2">
                {/* Left: Sidebar Toggle + Logo */}
                <div className="flex items-center gap-3">
                    <Button
                        onClick={onToggleSidebar}
                        variant="ghost"
                        size="icon"
                        className="text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-all duration-300 hover:scale-105"
                        title={
                            sidebarOpen
                                ? "Ẩn thanh sidebar"
                                : "Hiện thanh sidebar"
                        }
                    >
                        <Menu className="w-5 h-5" />
                    </Button>

                    <h1 className="text-xl font-semibold text-slate-800 dark:text-slate-100 tracking-tight">
                        TwinLearn
                    </h1>
                </div>

                {/* Right: Actions */}
                <div className="flex items-center gap-2 sm:gap-4">
                    <Button
                        type="button"
                        onClick={toggle}
                        variant="ghost"
                        size="icon"
                        aria-label={themeLabel}
                        title={themeLabel}
                        className="rounded-full text-muted-foreground hover:text-foreground shrink-0"
                    >
                        {theme === "dark" ? (
                            <Sun className="w-5 h-5" aria-hidden="true" />
                        ) : (
                            <Moon className="w-5 h-5" aria-hidden="true" />
                        )}
                    </Button>

                    {/* Lịch sử */}
                    <Button
                        onClick={() => setShowHistory(true)}
                        variant="outline"
                        size="sm"
                        aria-label="Lịch sử tìm kiếm"
                        title="Lịch sử tìm kiếm"
                        className="gap-2 rounded-lg border-slate-300 dark:border-slate-700 bg-white/60 dark:bg-slate-900/60 hover:bg-slate-100 dark:hover:bg-slate-800 hover:border-slate-400 dark:hover:border-slate-600 text-slate-700 dark:text-slate-200 font-medium transition-all duration-300 hover:shadow-sm"
                    >
                        <History className="w-4 h-4 text-slate-600 dark:text-slate-300" />
                        <span className="hidden sm:inline">Lịch sử</span>
                    </Button>

                    {/* Avatar */}
                    <div className="relative group">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center cursor-pointer hover:scale-110 hover:shadow-lg transition-all duration-300">
                            <User className="w-5 h-5 text-white" />
                        </div>

                        <div className="absolute right-0 mt-3 w-40 opacity-0 group-hover:opacity-100 pointer-events-none group-hover:pointer-events-auto transition-all duration-300 transform group-hover:-translate-y-1">
                            <div className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-md rounded-xl border border-slate-200 dark:border-slate-800 shadow-lg text-sm p-3">
                                <p className="text-slate-800 dark:text-slate-100 font-semibold">
                                    Đăng Nguyên
                                </p>
                                <p className="text-slate-500 dark:text-slate-400 text-xs mt-1">
                                    Nhà phát triển
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Modal Lịch sử */}
            {showHistory && (
                <SearchHistoryModal
                    onClose={() => setShowHistory(false)}
                    history={historyData || []}
                    onDeleteHistory={handleDeleteHistory}
                />
            )}
        </nav>
    );
}
