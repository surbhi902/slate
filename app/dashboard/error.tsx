'use client';

import { useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';

export default function DashboardError({
    error,
    reset,
}: {
    error: Error & { digest?: string };
    reset: () => void;
}) {
    useEffect(() => {
        // Log error to console for debugging
        console.error('Dashboard error boundary caught:', error);
    }, [error]);

    return (
        <div className="flex min-h-screen items-center justify-center p-4">
            <Card className="w-full max-w-md">
                <CardHeader>
                    <CardTitle>Dashboard Error</CardTitle>
                    <CardDescription>
                        We encountered an issue loading your dashboard. Please try again.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <p className="text-sm text-muted-foreground">
                        {error.message || 'Failed to load dashboard'}
                    </p>
                </CardContent>
                <CardFooter className="flex gap-2">
                    <Button onClick={reset} variant="default">
                        Retry
                    </Button>
                    <Button onClick={() => window.location.reload()} variant="outline">
                        Refresh page
                    </Button>
                </CardFooter>
            </Card>
        </div>
    );
}
