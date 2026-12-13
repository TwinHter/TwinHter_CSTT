import { useTranslation } from "react-i18next";
import { BookOpen, CheckSquare, Cpu, Info, ShieldAlert } from "lucide-react";
import { Button } from "../components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogTitle,
} from "../components/ui/dialog";
import { useAuth } from "../contexts/auth-context";
import { cn } from "../lib/utils";

export type PageType =
    | "introduction"
    | "checklist"
    | "problems"
    | "ai-helper"
    | "admin-diagnostics";

export interface NavigationProps {
    currentPage: string;
    setCurrentPage: (page: PageType) => void;
    isSidebarOpen?: boolean;
    isMobileMenuOpen?: boolean;
    onCloseMobileMenu?: () => void;
    onToggleSidebar?: () => void;
}

type NavLabelKey =
    | "nav.intro"
    | "nav.problems"
    | "nav.checklist"
    | "nav.aiHelper"
    | "nav.adminDiagnostics";

interface NavItem {
    id: PageType;
    labelKey: NavLabelKey;
    icon: typeof Info;
}

const NAV_ITEMS: NavItem[] = [
    { id: "introduction", labelKey: "nav.intro", icon: Info },
    { id: "problems", labelKey: "nav.problems", icon: BookOpen },
    { id: "checklist", labelKey: "nav.checklist", icon: CheckSquare },
    { id: "ai-helper", labelKey: "nav.aiHelper", icon: Cpu },
];

const ADMIN_NAV_ITEM: NavItem = {
    id: "admin-diagnostics",
    labelKey: "nav.adminDiagnostics",
    icon: ShieldAlert,
};

export default function Navigation({
    currentPage,
    setCurrentPage,
    isSidebarOpen = true,
    isMobileMenuOpen = false,
    onCloseMobileMenu,
}: NavigationProps) {
    const { t } = useTranslation();
    const { user } = useAuth();
    const visibleNavItems =
        user?.role === "Admin" ? [...NAV_ITEMS, ADMIN_NAV_ITEM] : NAV_ITEMS;

    const handleSelect = (page: PageType) => {
        setCurrentPage(page);
        onCloseMobileMenu?.();
    };

    const renderNavList = () => (
        <nav
            aria-label={t("nav.navigationLabel")}
            className="flex flex-col gap-1.5 p-3"
        >
            {visibleNavItems.map(({ id, labelKey, icon: Icon }) => {
                const isActive = currentPage === id;
                return (
                    <Button
                        key={id}
                        type="button"
                        onClick={() => handleSelect(id)}
                        variant="ghost"
                        aria-current={isActive ? "page" : undefined}
                        className={cn(
                            "group h-10 w-full justify-start gap-3 rounded-xl px-3.5 text-sm transition-colors",
                            isActive
                                ? "bg-primary font-semibold text-primary-foreground shadow-sm hover:bg-primary/95 hover:text-primary-foreground"
                                : "font-medium text-muted-foreground hover:bg-surface-subtle hover:text-foreground"
                        )}
                    >
                        <Icon
                            aria-hidden="true"
                            className={cn(
                                "h-4 w-4 shrink-0 transition-colors",
                                isActive
                                    ? "text-primary-foreground"
                                    : "text-muted-foreground group-hover:text-foreground"
                            )}
                        />
                        <span className="truncate">{t(labelKey)}</span>
                    </Button>
                );
            })}
        </nav>
    );

    return (
        <>
            {/* Desktop collapsible sidebar */}
            <aside
                aria-label={t("nav.sidebarLabel")}
                className={cn(
                    "hidden h-screen shrink-0 flex-col border-r border-border bg-card transition-[width] duration-200 md:flex",
                    isSidebarOpen
                        ? "w-64"
                        : "w-0 overflow-hidden border-r-0"
                )}
            >
                <div className="flex h-16 shrink-0 items-center border-b border-border px-4">
                    <span className="truncate text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        {t("nav.navigationHeading")}
                    </span>
                </div>
                <div className="flex-1 overflow-y-auto">{renderNavList()}</div>
            </aside>

            {/* Mobile drawer using Radix Dialog */}
            <Dialog
                open={isMobileMenuOpen}
                onOpenChange={(open) => {
                    if (!open) onCloseMobileMenu?.();
                }}
            >
                <DialogContent className="left-0 top-0 flex h-full max-h-screen w-72 max-w-[85vw] translate-x-0 translate-y-0 flex-col gap-0 rounded-none border-y-0 border-l-0 border-r border-border bg-card p-0 shadow-xl sm:max-w-72 md:hidden">
                    <div className="flex h-16 shrink-0 items-center gap-2.5 border-b border-border px-4 pr-12">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-brand-accent text-primary-foreground shadow-sm">
                            <BookOpen className="h-4 w-4" aria-hidden="true" />
                        </div>
                        <div className="min-w-0">
                            <DialogTitle className="truncate text-base font-bold tracking-tight text-foreground">
                                {t("nav.mobileMenuTitle")}
                            </DialogTitle>
                            <DialogDescription className="sr-only">
                                {t("nav.mobileMenuDesc")}
                            </DialogDescription>
                        </div>
                    </div>
                    <div className="flex-1 overflow-y-auto">
                        {renderNavList()}
                    </div>
                </DialogContent>
            </Dialog>
        </>
    );
}
