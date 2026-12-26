import React, { useState, useEffect } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import api from '../utils/axios';
import { AuthShell, Success, inputClass, buttonClass } from './ForgotPassword';

const ResetPassword = () => {
    const { state } = useLocation();
    const navigate = useNavigate();
    const [password, setPassword] = useState('');
    const [confirm, setConfirm] = useState('');
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const [done, setDone] = useState(false);

    useEffect(() => {
        if (!done) return;
        const timer = setTimeout(() => navigate('/login', { replace: true }), 2500);
        return () => clearTimeout(timer);
    }, [done, navigate]);

    // Only reachable after the code has been verified
    if (!state?.resetToken) return <Navigate to="/forgot-password" replace />;

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (password !== confirm) {
            setError('Passwords do not match');
            return;
        }
        setBusy(true);
        setError('');
        try {
            await api.post('/auth/reset-password', { ...state, password });
            setDone(true);
        } catch (err) {
            setError(err.response?.data?.message || 'Could not update the password');
        } finally {
            setBusy(false);
        }
    };

    return (
        <AuthShell>
            {done ? (
                <Success title="Password updated!" text="Taking you to login..." />
            ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                    <h1 className="text-3xl font-black">Set a new password</h1>
                    <input type="password" required minLength="8" autoFocus autoComplete="new-password" aria-label="New password" placeholder="New password (8+ characters)" value={password} onChange={(e) => setPassword(e.target.value)} className={inputClass} />
                    <input type="password" required minLength="8" autoComplete="new-password" aria-label="Confirm password" placeholder="Confirm password" value={confirm} onChange={(e) => setConfirm(e.target.value)} className={inputClass} />
                    {error && <p role="alert" className="fp-shake rounded-xl bg-red-50 p-3 text-red-600">{error}</p>}
                    <button type="submit" disabled={busy} className={buttonClass}>{busy ? 'Saving...' : 'Update password'}</button>
                </form>
            )}
        </AuthShell>
    );
};

export default ResetPassword;