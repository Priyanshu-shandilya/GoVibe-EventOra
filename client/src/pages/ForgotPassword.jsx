import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../utils/axios';

const styles = `
@keyframes fp-up { from { opacity: 0; transform: translateY(30px); } }
@keyframes fp-pop { from { opacity: 0; transform: scale(.3); } }
@keyframes fp-draw { to { stroke-dashoffset: 0; } }
@keyframes fp-shake { 25% { transform: translateX(-10px); } 75% { transform: translateX(10px); } }
.fp-up { animation: fp-up .6s ease-out; }
.fp-pop { animation: fp-pop .6s cubic-bezier(.2,1.5,.4,1); }
.fp-tick { stroke-dasharray: 60; stroke-dashoffset: 60; animation: fp-draw .6s ease-out .4s forwards; }
.fp-shake { animation: fp-shake .3s 2; }
@media (prefers-reduced-motion: reduce) { .fp-up, .fp-pop, .fp-shake { animation: none; } .fp-tick { animation: none; stroke-dashoffset: 0; } }
`;

export const inputClass = 'w-full rounded-xl border-2 border-slate-200 px-4 py-3 focus:border-orange-400 focus:outline-none';
export const buttonClass = 'w-full rounded-full bg-[#0b1033] py-3 font-bold text-white hover:bg-[#1e1b5e] disabled:bg-slate-300';

export const AuthShell = ({ children }) => (
    <div className="grid min-h-screen place-items-center bg-gradient-to-b from-[#030617] via-[#0d0b33] to-[#2a0f45] p-4">
        <style>{styles}</style>
        <div className="fp-up w-full max-w-md rounded-3xl bg-white p-8 text-center text-[#0b1033] shadow-2xl">{children}</div>
    </div>
);

export const Success = ({ title, text }) => (
    <div role="status" className="fp-pop">
        <svg viewBox="0 0 52 52" className="mx-auto h-28 w-28" aria-hidden="true">
            <circle cx="26" cy="26" r="25" fill="#34d399" />
            <path className="fp-tick" d="M14 27l8 8 16-17" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <h2 className="mt-5 text-2xl font-black">{title}</h2>
        <p className="mt-2 text-slate-500">{text}</p>
    </div>
);

const ForgotPassword = () => {
    const navigate = useNavigate();
    const [step, setStep] = useState('email'); // email, otp, verified
    const [email, setEmail] = useState('');
    const [otp, setOtp] = useState('');
    const [token, setToken] = useState('');
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');

    // Show the tick, then move to the new password page
    useEffect(() => {
        if (step !== 'verified') return;
        const timer = setTimeout(() => navigate('/reset-password', { replace: true, state: { email, resetToken: token } }), 2000);
        return () => clearTimeout(timer);
    }, [step, email, token, navigate]);

    const run = async (action) => {
        setBusy(true);
        setError('');
        try {
            await action();
        } catch (err) {
            setError(err.response?.data?.message || 'Something went wrong');
        } finally {
            setBusy(false);
        }
    };

    const sendOtp = (e) => {
        e.preventDefault();
        run(async () => {
            await api.post('/auth/forgot-password', { email });
            setOtp('');
            setStep('otp');
        });
    };

    const verifyOtp = (e) => {
        e.preventDefault();
        run(async () => {
            const { data } = await api.post('/auth/verify-reset-otp', { email, otp });
            setToken(data.resetToken);
            setStep('verified');
        });
    };

    return (
        <AuthShell>
            {step === 'verified' ? (
                <Success title="Verified!" text="Taking you to set a new password..." />
            ) : (
                <form onSubmit={step === 'email' ? sendOtp : verifyOtp} className="space-y-4">
                    <h1 className="text-3xl font-black">{step === 'email' ? 'Forgot password?' : 'Enter your code'}</h1>
                    <p className="text-slate-500">
                        {step === 'email' ? 'We will email you a 6-digit code.' : `If ${email} is registered, a code is on its way.`}
                    </p>
                    {step === 'email' ? (
                        <input key="email" type="email" required autoFocus aria-label="Email" placeholder="Your email" value={email} onChange={(e) => setEmail(e.target.value)} className={inputClass} />
                    ) : (
                        <input key="otp" type="text" inputMode="numeric" autoComplete="one-time-code" required autoFocus aria-label="6-digit code" placeholder="6-digit code" maxLength="6" value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))} className={`${inputClass} text-center text-2xl font-bold tracking-widest`} />
                    )}
                    {error && <p role="alert" className="fp-shake rounded-xl bg-red-50 p-3 text-red-600">{error}</p>}
                    <button type="submit" disabled={busy || (step === 'otp' && otp.length !== 6)} className={buttonClass}>
                        {busy ? 'Please wait...' : step === 'email' ? 'Send code' : 'Verify code'}
                    </button>
                    {step === 'otp' && (
                        <button type="button" onClick={sendOtp} disabled={busy} className="text-sm font-semibold underline">Resend code</button>
                    )}
                    <Link to="/login" className="block text-sm font-semibold underline">Back to login</Link>
                </form>
            )}
        </AuthShell>
    );
};

export default ForgotPassword;