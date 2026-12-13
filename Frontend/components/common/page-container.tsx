import type { ReactNode } from "react";

import { cn } from "../../lib/utils";

export interface PageContainerProps {
    children: ReactNode;
    className?: string;
    fillHeight?: boolean;
}

export function PageContainer({
    children,
    className,
    fillHeight = false,
}: PageContainerProps) {
    return (
        <div
            className={cn(
                "mx-auto w-full max-w-6xl space-y-6 p-4 sm:p-6 lg:p-8",
                fillHeight &&
                    "flex min-h-[calc(100vh-4rem)] flex-col gap-5 space-y-0",
                className
            )}
        >
            {children}
        </div>
    );
}
