"use client";

import * as React from "react";
import { useMediaQuery } from "usehooks-ts";

import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
    DialogFooter,
} from "@/components/ui/dialog";
import {
    Drawer,
    DrawerContent,
    DrawerDescription,
    DrawerHeader,
    DrawerTitle,
    DrawerTrigger,
    DrawerFooter,
} from "@/components/ui/drawer";

export interface ResponsiveDialogProps {
    open?: boolean;
    onOpenChange?: (open: boolean) => void;
    children: React.ReactNode;
}

export function ResponsiveDialog({
    open,
    onOpenChange,
    children,
}: ResponsiveDialogProps) {
    const isDesktop = useMediaQuery("(min-width: 768px)");

    if (isDesktop) {
        return (
            <Dialog open={open} onOpenChange={onOpenChange}>
                {children}
            </Dialog>
        );
    }

    return (
        <Drawer open={open} onOpenChange={onOpenChange}>
            {children}
        </Drawer>
    );
}

export function ResponsiveDialogTrigger({
    className,
    children,
    ...props
}: React.ComponentProps<typeof DialogTrigger>) {
    const isDesktop = useMediaQuery("(min-width: 768px)");

    if (isDesktop) {
        return (
            <DialogTrigger className={className} {...props}>
                {children}
            </DialogTrigger>
        );
    }

    return (
        <DrawerTrigger className={className} {...props}>
            {children}
        </DrawerTrigger>
    );
}

export function ResponsiveDialogContent({
    className,
    children,
    ...props
}: React.ComponentProps<typeof DialogContent>) {
    const isDesktop = useMediaQuery("(min-width: 768px)");

    if (isDesktop) {
        return (
            <DialogContent className={className} {...props}>
                {children}
            </DialogContent>
        );
    }

    return (
        <DrawerContent className={className} {...props}>
            {children}
        </DrawerContent>
    );
}

export function ResponsiveDialogHeader({
    className,
    children,
    ...props
}: React.ComponentProps<typeof DialogHeader>) {
    const isDesktop = useMediaQuery("(min-width: 768px)");

    if (isDesktop) {
        return (
            <DialogHeader className={className} {...props}>
                {children}
            </DialogHeader>
        );
    }

    return (
        <DrawerHeader className={className} {...props}>
            {children}
        </DrawerHeader>
    );
}

export function ResponsiveDialogFooter({
    className,
    children,
    ...props
}: React.ComponentProps<typeof DialogFooter>) {
    const isDesktop = useMediaQuery("(min-width: 768px)");

    if (isDesktop) {
        return (
            <DialogFooter className={className} {...props}>
                {children}
            </DialogFooter>
        );
    }

    return (
        <DrawerFooter className={className} {...props}>
            {children}
        </DrawerFooter>
    );
}

export function ResponsiveDialogTitle({
    className,
    children,
    ...props
}: React.ComponentProps<typeof DialogTitle>) {
    const isDesktop = useMediaQuery("(min-width: 768px)");

    if (isDesktop) {
        return (
            <DialogTitle className={className} {...props}>
                {children}
            </DialogTitle>
        );
    }

    return (
        <DrawerTitle className={className} {...props}>
            {children}
        </DrawerTitle>
    );
}

export function ResponsiveDialogDescription({
    className,
    children,
    ...props
}: React.ComponentProps<typeof DialogDescription>) {
    const isDesktop = useMediaQuery("(min-width: 768px)");

    if (isDesktop) {
        return (
            <DialogDescription className={className} {...props}>
                {children}
            </DialogDescription>
        );
    }

    return (
        <DrawerDescription className={className} {...props}>
            {children}
        </DrawerDescription>
    );
}
