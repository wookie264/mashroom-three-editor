import { useEffect, useRef } from 'react';

export function useAnimationLoop(callback: (time: number) => void) {
    const requestRef = useRef<number | null>(null);
    const callbackRef = useRef(callback);

    // Update callback ref if it changes, to avoid restarting the effect
    useEffect(() => {
        callbackRef.current = callback;
    }, [callback]);

    useEffect(() => {
        const animate = (time: number) => {
            if (callbackRef.current) {
                callbackRef.current(time);
            }
            requestRef.current = requestAnimationFrame(animate);
        };

        requestRef.current = requestAnimationFrame(animate);

        return () => {
            if (requestRef.current !== null) {
                cancelAnimationFrame(requestRef.current);
            }
        };
    }, []); // Empty dependency array ensures loop starts once and cleans up on unmount
}
