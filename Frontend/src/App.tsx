"use client";

import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { BookOpen, Loader2 } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import Navigation, { type PageType } from "../components/navigation";
import Navbar from "../components/navbar";
import ChecklistPage from "../components/checklist-page";
import ProblemsPage from "../components/problems-page";
import AiHelperPage from "../components/ai-helper-page";
import IntroductionPage from "../components/introduction-page";
import AdminDiagnosticsPage from "../components/admin-diagnostics-page";
import AuthPage from "../components/auth-page";
import LandingPage from "../components/landing-page";
import { useAuth } from "../contexts/auth-context";

type PublicView = "landing" | "login" | "register";

function AuthenticatedApp() {
    const { user } = useAuth();
    const isAdmin = user?.role === "Admin";
    const [currentPage, setCurrentPage] = useState<PageType>("introduction");
    const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(true);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState<boolean>(false);

    return (
        <div className="flex h-screen overflow-hidden bg-background text-foreground">
            <Navigation
                currentPage={currentPage}
                setCurrentPage={setCurrentPage}
                isSidebarOpen={isSidebarOpen}
                isMobileMenuOpen={isMobileMenuOpen}
                onCloseMobileMenu={() => setIsMobileMenuOpen(false)}
            />

            <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
                <Navbar
                    sidebarOpen={isSidebarOpen}
                    onToggleSidebar={() => setIsSidebarOpen((prev) => !prev)}
                    onOpenMobileMenu={() => setIsMobileMenuOpen(true)}
                />

                <main className="flex-1 overflow-y-auto px-4 py-6 sm:px-6 lg:px-8">
                    <AnimatePresence mode="wait">
                        {currentPage === "introduction" && (
                            <motion.div
                                key="introduction"
                                initial={{ opacity: 0, y: 8 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -8 }}
                                transition={{ duration: 0.2 }}
                            >
                                <IntroductionPage onNavigate={setCurrentPage} />
                            </motion.div>
                        )}
                        {currentPage === "checklist" && (
                            <motion.div
                                key="checklist"
                                initial={{ opacity: 0, y: 8 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -8 }}
                                transition={{ duration: 0.2 }}
                            >
                                <ChecklistPage />
                            </motion.div>
                        )}
                        {currentPage === "problems" && (
                            <motion.div
                                key="problems"
                                initial={{ opacity: 0, y: 8 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -8 }}
                                transition={{ duration: 0.2 }}
                            >
                                <ProblemsPage />
                            </motion.div>
                        )}
                        {currentPage === "ai-helper" && (
                            <motion.div
                                key="ai-helper"
                                initial={{ opacity: 0, y: 8 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -8 }}
                                transition={{ duration: 0.2 }}
                            >
                                <AiHelperPage />
                            </motion.div>
                        )}
                        {currentPage === "admin-diagnostics" && (
                            <motion.div
                                key="admin-diagnostics"
                                initial={{ opacity: 0, y: 8 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -8 }}
                                transition={{ duration: 0.2 }}
                            >
                                {isAdmin ? (
                                    <AdminDiagnosticsPage />
                                ) : (
                                    <IntroductionPage
                                        onNavigate={setCurrentPage}
                                    />
                                )}
                            </motion.div>
                        )}
                    </AnimatePresence>
                </main>
            </div>
        </div>
    );
}

export default function App() {
    const { t } = useTranslation();
    const { isAuthenticated, isLoading } = useAuth();
    const [publicView, setPublicView] = useState<PublicView>("landing");

    useEffect(() => {
        if (isAuthenticated) {
            setPublicView("landing");
        }
    }, [isAuthenticated]);

    if (isLoading) {
        return (
            <main className="flex min-h-screen items-center justify-center bg-background px-4 text-foreground">
                <div
                    role="status"
                    className="flex flex-col items-center gap-4 rounded-2xl border border-border bg-card px-8 py-7 text-center shadow-sm"
                >
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-brand-accent text-primary-foreground shadow-sm">
                        <BookOpen className="h-6 w-6" aria-hidden="true" />
                    </div>
                    <div className="flex items-center gap-2.5 text-muted-foreground">
                        <Loader2
                            className="h-4 w-4 animate-spin text-primary"
                            aria-hidden="true"
                        />
                        <p className="text-sm font-medium text-foreground">
                            {t("auth.loadingSession")}
                        </p>
                    </div>
                </div>
            </main>
        );
    }

    if (!isAuthenticated) {
        if (publicView === "landing") {
            return (
                <LandingPage
                    onOpenAuth={(mode) => setPublicView(mode)}
                />
            );
        }

        return (
            <AuthPage
                key={publicView}
                initialMode={publicView}
                onBackToLanding={() => setPublicView("landing")}
            />
        );
    }

    return <AuthenticatedApp />;
}
