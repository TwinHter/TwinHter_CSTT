"use client";

import { History, LogOut, Menu, Moon, Sun, User } from "lucide-react";
import { Button } from "../components/ui/button";
import { useEffect, useRef, useState } from "react";
import SearchHistoryModal from "../components/search-history-modal";
import type { SearchHistory } from "../lib/types";
import useTheme from "../hooks/useTheme";
import {
    useSearchHistory,
    useDeleteHistoryItem,
} from "../hooks/useSearchHistory";
import { useAuth } from "../contexts/auth-context";

interface NavbarProps {
    history: SearchHistory[];
    sidebarOpen: boolean;
    onToggleSidebar: () => void;
}

export default function Navbar({ sidebarOpen, onToggleSidebar }: NavbarProps) {
    const { theme, toggle } = useTheme();
    const themeLabel = theme === "dark" ? "Bật chế độ sáng" : "Bật chế độ tối";
    const [showHistory, setShowHistory] = useState(false);
    const [showUserMenu, setShowUserMenu] = useState(false);
    const [isLoggingOut, setIsLoggingOut] = useState(false);
    const userMenuRef = useRef<HTMLDivElement>(null);
    const { user, logout } = useAuth();
    const { data: historyData } = useSearchHistory();
    const deleteHistoryMutation = useDeleteHistoryItem();

    useEffect(() => {
        if (!showUserMenu) return;
        const handleClickOutside = (event: MouseEvent) => {
            if (
                userMenuRef.current &&
                !userMenuRef.current.contains(event.target as Node)
            ) {
                setShowUserMenu(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, [showUserMenu]);

    const handleDeleteHistory = (id: number) => {
        deleteHistoryMutation.mutate(id);
    };

    const handleLogout = async () => {
        if (isLoggingOut) return;
        setIsLoggingOut(true);
        setShowUserMenu(false);
        try {
            await logout();
        } finally {
            setIsLoggingOut(false);
        }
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

                    {/* Avatar & User Menu */}
                    <div className="relative" ref={userMenuRef}>
                        <button
                            type="button"
                            onClick={() => setShowUserMenu((prev) => !prev)}
                            aria-expanded={showUserMenu}
                            aria-haspopup="menu"
                            aria-label="Menu tài khoản"
                            className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center cursor-pointer hover:scale-105 hover:shadow-lg transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
                        >
                            <User className="w-5 h-5 text-white" />
                        </button>

                        {showUserMenu && (
                            <div
                                role="menu"
                                className="absolute right-0 mt-2 w-60 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md rounded-xl border border-slate-200 dark:border-slate-800 shadow-lg text-sm p-3 space-y-3 z-40"
                            >
                                <div className="min-w-0 border-b border-slate-100 dark:border-slate-800 pb-2.5">
                                    <p className="text-slate-800 dark:text-slate-100 font-semibold truncate">
                                        {user?.username ?? "Người dùng"}
                                    </p>
                                    {user?.email && (
                                        <p className="text-slate-500 dark:text-slate-400 text-xs mt-0.5 truncate">
                                            {user.email}
                                        </p>
                                    )}
                                    {user?.role && (
                                        <span className="inline-block mt-1.5 px-2 py-0.5 text-[11px] font-medium rounded-full bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-100 dark:border-blue-900">
                                            {user.role}
                                        </span>
                                    )}
                                </div>

                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    onClick={handleLogout}
                                    disabled={isLoggingOut}
                                    className="w-full justify-start gap-2 text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 hover:bg-red-50 dark:hover:bg-red-950/50"
                                >
                                    <LogOut className="w-4 h-4" />
                                    <span>
                                        {isLoggingOut
                                            ? "Đang đăng xuất..."
                                            : "Đăng xuất"}
                                    </span>
                                </Button>
                            </div>
                        )}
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
