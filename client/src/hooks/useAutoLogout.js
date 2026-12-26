
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const useAutoLogout = (isAuthenticated, logout, timeout = 15 * 60 * 1000) => {
    const navigate = useNavigate();

    useEffect(() => {
        if (!isAuthenticated) return;

        let timer;

        const handleLogout = () => {
            logout();
            navigate('/login', { replace: true });
        };

        const resetTimer = () => {
            clearTimeout(timer);
            timer = setTimeout(handleLogout, timeout);
        };

        const events = [
            'mousedown',
            'mousemove',
            'keydown',
            'scroll',
            'touchstart',
            'click'
        ];

        events.forEach(event => {
            window.addEventListener(event, resetTimer, { passive: true });
        });

        // Start the inactivity timer
        resetTimer();

        return () => {
            clearTimeout(timer);

            events.forEach(event => {
                window.removeEventListener(event, resetTimer);
            });
        };

    }, [isAuthenticated, logout, navigate, timeout]);
};

export default useAutoLogout;
