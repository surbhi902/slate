"use client"

import * as React from "react"
import { Moon, Sun, Monitor, Check } from "lucide-react"
import { useTheme } from "next-themes"
import { Button } from "@/components/ui/button"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

const OPTIONS = [
    { value: "light", label: "Light", Icon: Sun },
    { value: "dark", label: "Dark", Icon: Moon },
    { value: "system", label: "System", Icon: Monitor },
] as const

export function ThemeToggle() {
    const { theme, setTheme } = useTheme()

    // Icon shown in the trigger button
    const ActiveIcon = theme === "dark" ? Moon : theme === "system" ? Monitor : Sun

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button
                    variant="ghost"
                    size="icon"
                    className="relative h-9 w-9 rounded-full border border-border/50 hover:bg-accent/50 transition-colors shadow-sm"
                    aria-label="Toggle theme"
                >
                    <Sun className="h-4 w-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
                    <Moon className="absolute h-4 w-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
                    <span className="sr-only">Toggle theme</span>
                </Button>
            </DropdownMenuTrigger>

            <DropdownMenuContent
                align="end"
                className="min-w-[10rem] rounded-xl border border-border/60 bg-popover p-1.5 shadow-lg"
            >
                {/* Header label */}
                <p className="px-2 pb-1.5 pt-0.5 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground/60">
                    Appearance
                </p>

                {OPTIONS.map(({ value, label, Icon }) => {
                    const isActive = theme === value
                    return (
                        <DropdownMenuItem
                            key={value}
                            onClick={() => setTheme(value)}
                            className={`flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm cursor-pointer transition-colors ${isActive
                                    ? "bg-primary/10 text-primary font-medium"
                                    : "text-foreground hover:bg-accent"
                                }`}
                        >
                            <Icon className="h-4 w-4 shrink-0" />
                            {label}
                            {isActive && (
                                <Check className="ml-auto h-3.5 w-3.5 text-primary" />
                            )}
                        </DropdownMenuItem>
                    )
                })}
            </DropdownMenuContent>
        </DropdownMenu>
    )
}
