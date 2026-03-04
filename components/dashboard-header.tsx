"use client";

import Link from "next/link";
import { User } from "next-auth";
import { SignOutButton } from "@/components/sign-out-button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { LogOut, User as UserIcon } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";

interface DashboardHeaderProps {
    user: User;
}

export function DashboardHeader({ user }: DashboardHeaderProps) {
    const initials = user.name?.split(" ").map((n) => n[0]).join("") || user.email?.charAt(0).toUpperCase() || "U";

    return (
        <header className="sticky top-0 z-40 w-full bg-background/80 backdrop-blur-md border-b border-border/40 shadow-sm supports-[backdrop-filter]:bg-background/60">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between max-w-[1400px]">
                {/* Branding */}
                <div className="flex items-center gap-2">
                    <Link href="/dashboard" className="flex items-center space-x-2">
                        <div className="bg-primary/10 p-1.5 rounded-lg border border-primary/20">
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                className="h-5 w-5 text-primary"
                            >
                                <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
                                <polyline points="14 2 14 8 20 8" />
                                <line x1="16" y1="13" x2="8" y2="13" />
                                <line x1="16" y1="17" x2="8" y2="17" />
                                <line x1="10" y1="9" x2="8" y2="9" />
                            </svg>
                        </div>
                        <span className="font-bold text-xl tracking-tight hidden sm:inline-block">Slate.</span>
                    </Link>
                </div>

                {/* User Nav */}
                <div className="flex items-center gap-4">
                    <ThemeToggle />
                    <Popover>
                        <PopoverTrigger asChild>
                            <Button variant="ghost" className="relative h-10 w-10 rounded-full border border-border/50 hover:bg-accent/50 transition-colors p-0 overflow-hidden shadow-sm">
                                <Avatar className="h-full w-full">
                                    <AvatarImage src={user.image || ""} alt={user.name || "User Avatar"} referrerPolicy="no-referrer" />
                                    <AvatarFallback className="bg-primary/5 text-primary text-xs font-semibold">{initials}</AvatarFallback>
                                </Avatar>
                            </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-64 p-2 mt-2 mr-4 rounded-xl shadow-lg border border-border/50" align="end" sideOffset={5}>
                            <div className="flex flex-col space-y-3 p-2">
                                <div className="flex flex-col space-y-1">
                                    <p className="text-sm font-medium leading-none">{user.name}</p>
                                    <p className="text-xs text-muted-foreground truncate">{user.email}</p>
                                </div>
                                <div className="h-px bg-border/50 -mx-2" />
                                <form action="/api/auth/signout" method="POST">
                                    <input type="hidden" name="csrfToken" value="" />
                                    <Button type="submit" variant="ghost" className="w-full justify-start text-muted-foreground hover:text-foreground">
                                        <LogOut className="mr-2 h-4 w-4" />
                                        Sign out
                                    </Button>
                                </form>
                            </div>
                        </PopoverContent>
                    </Popover>
                </div>
            </div>
        </header>
    );
}
