"use client";

import * as React from "react";
import { cn } from "@cpxindo/utils";

interface DrawerProps {
    isOpen: boolean;
    onClose: () => void;
    children: React.ReactNode;
    side?: "left" | "right" | "bottom";
    title?: string;
}

export function Drawer({
    isOpen,
    onClose,
    children,
    side = "right",
    title,
}: DrawerProps) {
    // Close on escape key
    React.useEffect(() => {
        const handleEscape = (e: KeyboardEvent) => {
            if (e.key === "Escape") onClose();
        };

        if (isOpen) {
            document.addEventListener("keydown", handleEscape);
            document.body.style.overflow = "hidden";
        }

        return () => {
            document.removeEventListener("keydown", handleEscape);
            document.body.style.overflow = "";
        };
    }, [isOpen, onClose]);

    const sideStyles = {
        left: "left-0 top-0 h-full w-[85vw] max-w-sm -translate-x-full data-[state=open]:translate-x-0",
        right: "right-0 top-0 h-full w-[85vw] max-w-sm translate-x-full data-[state=open]:translate-x-0",
        bottom: "bottom-0 left-0 right-0 h-auto max-h-[85vh] translate-y-full data-[state=open]:translate-y-0 rounded-t-2xl",
    };

    return (
        <>
            {/* Backdrop */}
            <div
                className={cn(
                    "fixed inset-0 z-50 bg-black/50 backdrop-blur-sm transition-opacity duration-300",
                    isOpen ? "opacity-100" : "opacity-0 pointer-events-none"
                )}
                onClick={onClose}
                aria-hidden="true"
            />

            {/* Drawer panel */}
            <div
                role="dialog"
                aria-modal="true"
                aria-label={title}
                data-state={isOpen ? "open" : "closed"}
                className={cn(
                    "fixed z-50 bg-white dark:bg-zinc-900 shadow-2xl transition-transform duration-300 ease-out flex flex-col",
                    sideStyles[side]
                )}
            >
                {/* Header */}
                {title && (
                    <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 px-4 py-3">
                        <h2 className="font-semibold text-zinc-900 dark:text-zinc-100">
                            {title}
                        </h2>
                        <button
                            onClick={onClose}
                            className="rounded-full p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                            aria-label="Close drawer"
                        >
                            <svg
                                className="h-5 w-5 text-zinc-500"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M6 18L18 6M6 6l12 12"
                                />
                            </svg>
                        </button>
                    </div>
                )}

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-4">{children}</div>
            </div>
        </>
    );
}
