import * as React from "react";
import { cn } from "@cpxindo/utils";

export interface InputProps
    extends React.InputHTMLAttributes<HTMLInputElement> {
    label?: string;
    error?: string;
    hint?: string;
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
    ({ className, type = "text", label, error, hint, id, ...props }, ref) => {
        const inputId = id || React.useId();

        return (
            <div className="w-full space-y-1.5">
                {label && (
                    <label
                        htmlFor={inputId}
                        className="block text-sm font-medium text-zinc-700 dark:text-zinc-300"
                    >
                        {label}
                    </label>
                )}
                <input
                    type={type}
                    id={inputId}
                    className={cn(
                        "flex h-11 w-full rounded-lg border bg-white px-4 py-2 text-sm transition-colors",
                        "placeholder:text-zinc-400",
                        "focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-1",
                        "disabled:cursor-not-allowed disabled:opacity-50",
                        "dark:bg-zinc-900 dark:text-zinc-100",
                        error
                            ? "border-red-500 focus:ring-red-500"
                            : "border-zinc-200 dark:border-zinc-700",
                        className
                    )}
                    ref={ref}
                    aria-invalid={!!error}
                    aria-describedby={error ? `${inputId}-error` : undefined}
                    {...props}
                />
                {error && (
                    <p id={`${inputId}-error`} className="text-sm text-red-500">
                        {error}
                    </p>
                )}
                {hint && !error && (
                    <p className="text-sm text-zinc-500 dark:text-zinc-400">{hint}</p>
                )}
            </div>
        );
    }
);

Input.displayName = "Input";

export interface TextareaProps
    extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
    label?: string;
    error?: string;
}

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
    ({ className, label, error, id, ...props }, ref) => {
        const inputId = id || React.useId();

        return (
            <div className="w-full space-y-1.5">
                {label && (
                    <label
                        htmlFor={inputId}
                        className="block text-sm font-medium text-zinc-700 dark:text-zinc-300"
                    >
                        {label}
                    </label>
                )}
                <textarea
                    id={inputId}
                    className={cn(
                        "flex min-h-[120px] w-full rounded-lg border bg-white px-4 py-3 text-sm transition-colors resize-none",
                        "placeholder:text-zinc-400",
                        "focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-1",
                        "disabled:cursor-not-allowed disabled:opacity-50",
                        "dark:bg-zinc-900 dark:text-zinc-100",
                        error
                            ? "border-red-500 focus:ring-red-500"
                            : "border-zinc-200 dark:border-zinc-700",
                        className
                    )}
                    ref={ref}
                    aria-invalid={!!error}
                    {...props}
                />
                {error && <p className="text-sm text-red-500">{error}</p>}
            </div>
        );
    }
);

Textarea.displayName = "Textarea";

export { Input, Textarea };
