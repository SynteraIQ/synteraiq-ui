'use client';

import { useEffect } from 'react';
import { Button } from '@synteraiq/design-system';

export default function Error({
    error,
    reset,
}: {
    error: Error & { digest?: string };
    reset: () => void;
}) {
    useEffect(() => {
        // Log the error to an error reporting service
        console.error(error);
    }, [error]);

    return (
        <div className="flex min-h-screen flex-col items-center justify-center p-4">
            <div className="max-w-md text-center">
                <h2 className="mb-4 text-2xl font-bold">Something went wrong!</h2>
                <p className="mb-6 text-muted-foreground">
                    {error.message || 'An unexpected error occurred'}
                </p>
                <Button onClick={() => reset()}>Try again</Button>
            </div>
        </div>
    );
}
