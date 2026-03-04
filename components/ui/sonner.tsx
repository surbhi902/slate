'use client';

import { Toaster as Sonner } from 'sonner';

type ToasterProps = React.ComponentProps<typeof Sonner>;

/**
 * Sonner toast component wrapper
 * 
 * Provides toast notifications with theme support.
 * Uses sonner library for accessible, customizable toasts.
 * 
 * @example
 * // In your layout or providers:
 * <Toaster />
 * 
 * // In your components:
 * import { toast } from 'sonner';
 * toast.success('Task created successfully');
 * toast.error('Failed to create task', {
 *   action: {
 *     label: 'Retry',
 *     onClick: () => handleRetry(),
 *   },
 * });
 */
const Toaster = ({ ...props }: ToasterProps) => {
    return (
        <Sonner
            theme="system"
            className="toaster group"
            toastOptions={{
                classNames: {
                    toast:
                        'group toast group-[.toaster]:bg-background group-[.toaster]:text-foreground group-[.toaster]:border-border group-[.toaster]:shadow-lg',
                    description: 'group-[.toast]:text-muted-foreground',
                    actionButton:
                        'group-[.toast]:bg-primary group-[.toast]:text-primary-foreground',
                    cancelButton:
                        'group-[.toast]:bg-muted group-[.toast]:text-muted-foreground',
                },
            }}
            {...props}
        />
    );
};

export { Toaster };
