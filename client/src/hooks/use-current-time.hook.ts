import { useEffect, useState } from 'react';

export const useCurrentTime = () => {
    const [currentTime, setCurrentTime] = useState(() => Date.now());

    useEffect(() => {
        const timer = setInterval(() => setCurrentTime(Date.now()), 30000);

        return () => clearInterval(timer);
    }, []);

    return currentTime;
};
