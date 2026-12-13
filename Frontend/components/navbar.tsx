"use client";

import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
    BookOpen,
    History,
    LogOut,
    Menu,
    PanelLeftClose,
    PanelLeftOpen,
    User,
} from "lucide-react";
import { Button } from "../components/ui/button";
import { Badge } from "../components/ui/badge";
import { LanguageToggle, ThemeToggle } from "./common";
import SearchHistoryModal from "../components/search-history-modal";
import { useDismiss } from "../hooks/useDismiss";
import {
    useDeleteHistoryItem,
    useSearchHistory,
} from "../hooks/useSearchHistory";
import { useAuth } from "../contexts/auth-context";

export interface NavbarProps {
    sidebarOpen: boolean;
    onToggleSidebar: () => void;
    onOpenMobileMenu?: () => void;
}

export default function Navbar({
    sidebarOpen,
    onToggleSidebar,
    onOpenMobileMenu,
}: NavbarProps) {
    const { t } = useTranslation();
    const sidebarLabel = sidebarOpen
        ? t("nav.collapseSidebar")
        : t("nav.expandSidebar");

    const [showHistory, setShowHistory] = useState(false);
    const [showUserMenu, setShowUserMenu] = useState(false);
    const [isLoggingOut, setIsLoggingOut] = useState(false);
    const userMenuRef = useRef<HTMLDivElement>(null);

    const { user, logout } = useAuth();
    const { data: historyData } = useSearchHistory();
    const deleteHistoryMutation = useDeleteHistoryItem();

    useDismiss(userMenuRef, showUserMenu, () => setShowUserMenu(false));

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
        <header className="sticky top-0 z-30 w-full border-b border-border bg-card/90 backdrop-blur-md">
            <div className="flex h-16 items-center justify-between gap-2 px-3 sm:px-6">
                {/* Left: Sidebar Toggle + Brand */}
                <div className="flex min-w-0 items-center gap-2.5">
                    <Button
                        type="button"
                        onClick={onOpenMobileMenu ?? onToggleSidebar}
                        variant="ghost"
                        size="icon"
                        aria-label={t("nav.openMenu")}
                        title={t("nav.openMenu")}
                        className="shrink-0 rounded-lg text-muted-foreground hover:bg-surface-subtle hover:text-foreground focus-visible:ring-offset-background md:hidden"
                    >
                        <Menu className="h-5 w-5" aria-hidden="true" />
                    </Button>

                    <Button
                        type="button"
                        onClick={onToggleSidebar}
                        variant="ghost"
                        size="icon"
                        aria-label={sidebarLabel}
                        title={sidebarLabel}
                        className="hidden shrink-0 rounded-lg text-muted-foreground hover:bg-surface-subtle hover:text-foreground focus-visible:ring-offset-background md:inline-flex"
                    >
                        {sidebarOpen ? (
                            <PanelLeftClose
                                className="h-5 w-5"
                                aria-hidden="true"
                            />
                        ) : (
                            <PanelLeftOpen
                                className="h-5 w-5"
                                aria-hidden="true"
                            />
                        )}
                    </Button>

                    <div className="flex min-w-0 items-center gap-2.5">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-brand-accent text-primary-foreground shadow-sm">
                            <BookOpen className="h-4 w-4" aria-hidden="true" />
                        </div>
                        <span className="truncate text-lg font-bold tracking-tight text-foreground">
                            {t("nav.brand")}
                        </span>
                    </div>
                </div>

                {/* Right: Actions */}
                <div className="flex shrink-0 items-center gap-2 sm:gap-3">
                    <LanguageToggle />
                    <ThemeToggle />

                    <Button
                        type="button"
                        onClick={() => setShowHistory(true)}
                        variant="outline"
                        size="sm"
                        aria-label={t("nav.searchHistory")}
                        title={t("nav.searchHistory")}
                        className="gap-2 rounded-lg border-border bg-card text-foreground hover:bg-surface-subtle focus-visible:ring-offset-background"
                    >
                        <History
                            className="h-4 w-4 text-muted-foreground"
                            aria-hidden="true"
                        />
                        <span className="hidden sm:inline">
                            {t("nav.searchHistory")}
                        </span>
                    </Button>

                    {/* Avatar & User Menu */}
                    <div className="relative" ref={userMenuRef}>
                        <button
                            type="button"
                            onClick={() => setShowUserMenu((prev) => !prev)}
                            aria-expanded={showUserMenu}
                            aria-haspopup="menu"
                            aria-label={t("nav.account")}
                            title={t("nav.account")}
                            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-gradient-to-br from-primary to-brand-accent text-primary-foreground shadow-sm transition-opacity hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                        >
                            <User className="h-4 w-4" aria-hidden="true" />
                        </button>

                        {showUserMenu && (
                            <div
                                role="menu"
                                aria-label={t("nav.account")}
                                className="absolute right-0 z-40 mt-2 w-64 rounded-xl border border-border bg-popover p-3 text-sm text-popover-foreground shadow-lg"
                            >
                                <div className="min-w-0 border-b border-border pb-3">
                                    <p className="truncate font-semibold text-foreground">
                                        {user?.username ?? t("nav.account")}
                                    </p>
                                    {user?.email && (
                                        <p className="mt-0.5 truncate text-xs text-muted-foreground">
                                            {user.email}
                                        </p>
                                    )}
                                    {user?.role && (
                                        <Badge variant="info" className="mt-2">
                                            {user.role}
                                        </Badge>
                                    )}
                                </div>

                                <div className="pt-2">
                                    <Button
                                        type="button"
                                        role="menuitem"
                                        variant="ghost"
                                        size="sm"
                                        onClick={handleLogout}
                                        disabled={isLoggingOut}
                                        className="w-full justify-start gap-2 text-destructive hover:bg-destructive/10 hover:text-destructive focus-visible:ring-offset-background"
                                    >
                                        <LogOut
                                            className="h-4 w-4"
                                            aria-hidden="true"
                                        />
                                        <span>
                                            {isLoggingOut
                                                ? t("auth.submitting")
                                                : t("nav.logout")}
                                        </span>
                                    </Button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {showHistory && (
                <SearchHistoryModal
                    onClose={() => setShowHistory(false)}
                    history={historyData || []}
                    onDeleteHistory={handleDeleteHistory}
                />
            )}
        </header>
    );
}
