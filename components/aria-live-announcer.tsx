'use client';

import { useEffect, useRef, useState } from 'react';

interface AriaLiveAnnouncerProps {
    message: string;
    politeness?: 'polite' | 'assertive';
}

/**
 * AriaLiveAnnouncer component for screen reader announcements
 * 
 * Features:
 * - ARIA live region for dynamic content changes
 * - Announces task operations to screen readers
 * - Configurable politeness level
 * 
 * Requirements: 11.6
 */
export function AriaLiveAnnouncer({ message, politeness = 'polite' }: AriaLiveAnnouncerProps) {
    const [announcement, setAnnouncement] = useState('');
    const timeoutRef = useRef<NodeJS.Timeout | undefined>(undefined);

    useEffect(() => {
        if (message) {
            // Clear any existing timeout
            if (timeoutRef.current) {
                clearTimeout(timeoutRef.current);
            }

            // Set the announcement
            setAnnouncement(message);

            // Clear the announcement after 1 second to allow for new announcements
            timeoutRef.current = setTimeout(() => {
                setAnnouncement('');
            }, 1000);
        }

        return () => {
            if (timeoutRef.current) {
                clearTimeout(timeoutRef.current);
            }
        };
    }, [message]);

    return (
        <div
            role="status"
            aria-live={politeness}
            aria-atomic="true"
            className="sr-only"
        >
            {announcement}
        </div>
    );
}

/**
 * Hook for managing ARIA live announcements
 */
export function useAriaAnnouncer() {
    const [message, setMessage] = useState('');

    const announce = (text: string) => {
        setMessage(text);
    };

    return { message, announce };
}
