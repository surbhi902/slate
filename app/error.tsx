'use client';

import { useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';

export default function Error({
    error,
    reset,
}: {
    error: Error & { digest?: string };
    reset: () => void;
}) {
    useEffect(() => {
        // Log error to console for debugging
        console.error('Root error boundary caught:', error);
    }, [error]);

    return (
        <div className="flex min-h-screen items-center justify-center p-4">
            <Card className="w-full max-w-md">
                <CardHeader>
                    <CardTitle>Something went wrong</CardTitle>
                    <CardDescription>
                        An unexpected error occurred. Please try again or return to the home page.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <p className="text-sm text-muted-foreground">
                        {error.message || 'An unknown error occurred'}
                    </p>
                </CardContent>
                <CardFooter className="flex gap-2">
                    <Button onClick={reset} variant="default">
                        Try again
                    </Button>
                    <Button onClick={() => (window.location.href = '/')} variant="outline">
                        Go home
                    </Button>
                </CardFooter>
            </Card>
        </div>
    );
}
