"use client";

import * as React from "react";
import { cn } from "@cpxindo/utils";
import { Button } from "./button";

interface DialogProps {
    isOpen: boolean;
    onClose: () => void;
    children: React.ReactNode;
    title?: string;
    description?: string;
}

export function Dialog({
    isOpen,
    onClose,
    children,
    title,
    description,
}: DialogProps) {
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

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-black/50 backdrop-blur-sm"
                onClick={onClose}
                aria-hidden="true"
            />

            {/* Dialog panel */}
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby={title ? "dialog-title" : undefined}
                aria-describedby={description ? "dialog-description" : undefined}
                className={cn(
                    "relative z-10 w-[90vw] max-w-md rounded-2xl bg-white dark:bg-zinc-900 p-6 shadow-2xl",
                    "animate-in fade-in-0 zoom-in-95 duration-200"
                )}
            >
                {/* Close button */}
                <button
                    onClick={onClose}
                    className="absolute right-4 top-4 rounded-full p-1.5 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                    aria-label="Close dialog"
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

                {/* Header */}
                {title && (
                    <h2
                        id="dialog-title"
                        className="text-lg font-semibold text-zinc-900 dark:text-zinc-100 pr-8"
                    >
                        {title}
                    </h2>
                )}
                {description && (
                    <p
                        id="dialog-description"
                        className="mt-2 text-sm text-zinc-500 dark:text-zinc-400"
                    >
                        {description}
                    </p>
                )}

                {/* Content */}
                <div className={cn(title || description ? "mt-4" : "")}>{children}</div>
            </div>
        </div>
    );
}

// Confirmation dialog helper
interface ConfirmDialogProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => void;
    title: string;
    description?: string;
    confirmText?: string;
    cancelText?: string;
    variant?: "default" | "destructive";
    isLoading?: boolean;
}

export function ConfirmDialog({
    isOpen,
    onClose,
    onConfirm,
    title,
    description,
    confirmText = "Konfirmasi",
    cancelText = "Batal",
    variant = "default",
    isLoading = false,
}: ConfirmDialogProps) {
    return (
        <Dialog isOpen={isOpen} onClose={onClose} title={title} description={description}>
            <div className="flex gap-3 justify-end mt-4">
                <Button variant="outline" onClick={onClose} disabled={isLoading}>
                    {cancelText}
                </Button>
                <Button
                    variant={variant === "destructive" ? "destructive" : "default"}
                    onClick={onConfirm}
                    isLoading={isLoading}
                >
                    {confirmText}
                </Button>
            </div>
        </Dialog>
    );
}
