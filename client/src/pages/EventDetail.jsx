import React, { useState, useEffect, useContext } from 'react';
import { createPortal } from 'react-dom';
import { Link, useParams, useNavigate } from 'react-router-dom';
import api from '../utils/axios';
import { AuthContext } from '../context/AuthContext';
import { FaCalendarAlt, FaMapMarkerAlt, FaChair, FaArrowLeft } from 'react-icons/fa';

const styles = `
@keyframes ed-up { from { opacity: 0; transform: translateY(40px); } }
@keyframes ed-zoom { to { transform: scale(1.15); } }
@keyframes ed-flow { to { background-position: 200% 0; } }
@keyframes ed-glow { 50% { box-shadow: 0 0 28px 6px rgba(255,140,105,.7); } }
@keyframes ed-drift { to { transform: translate(20vw, 15vh) scale(1.35); } }
@keyframes ed-twinkle { 0%, 100% { opacity: .15; transform: scale(.6); } 50% { opacity: 1; transform: scale(1.2); } }
@keyframes ed-shoot { 0% { transform: rotate(35deg) translateX(0); opacity: 0; } 3% { opacity: 1; } 15%, 100% { transform: rotate(35deg) translateX(500px); opacity: 0; } }
.ed-up { animation: ed-up .7s cubic-bezier(.2,1.2,.4,1) backwards; }
.ed-zoom { animation: ed-zoom 14s ease-in-out infinite alternate; }
.ed-flow { background: linear-gradient(90deg,#ffd166,#ff8c69,#ff5d8f,#ffd166); background-size: 200% 100%; animation: ed-flow 3s linear infinite; }
.ed-glow:enabled { animation: ed-glow 2s ease-in-out infinite; }
.ed-aurora { position: absolute; width: 60vmax; height: 60vmax; border-radius: 50%; animation: ed-drift ease-in-out infinite alternate; }
.ed-star { position: absolute; border-radius: 50%; background: #fff; box-shadow: 0 0 6px 1px rgba(255,255,255,.8); animation: ed-twinkle ease-in-out infinite; }
.ed-shoot { position: absolute; width: 140px; height: 2px; opacity: 0; background: linear-gradient(90deg, transparent, #fff); animation: ed-shoot 7s linear infinite; }
body { overflow-x: clip; }
@media (prefers-reduced-motion: reduce) { .ed-up, .ed-zoom, .ed-flow, .ed-glow:enabled, .ed-aurora, .ed-star, .ed-shoot { animation: none; } }
`;

// Full-width night sky background
const page = 'relative isolate overflow-clip min-h-screen w-screen ml-[calc(50%-50vw)] bg-gradient-to-b from-[#030617] via-[#0d0b33] to-[#2a0f45] px-4 py-8 text-white';

const successStyles = `
@keyframes ok-fade { from { opacity: 0; } }
@keyframes ok-pop { from { opacity: 0; transform: scale(.3); } }
@keyframes ok-draw { to { stroke-dashoffset: 0; } }
@keyframes ok-fall { to { transform: translateY(115vh) rotate(720deg); } }
.ok-fade { animation: ok-fade .3s ease-out; }
.ok-pop { animation: ok-pop .6s cubic-bezier(.2,1.5,.4,1) backwards; }
.ok-tick { stroke-dasharray: 60; stroke-dashoffset: 60; animation: ok-draw .6s ease-out .5s forwards; }
.ok-confetti { position: absolute; top: -20px; animation: ok-fall linear infinite; }
@media (prefers-reduced-motion: reduce) { .ok-fade, .ok-pop { animation: none; } .ok-tick { animation: none; stroke-dashoffset: 0; } .ok-confetti { display: none; } }
`;

// Aurora lights, twinkling stars and shooting stars
const NightSky = () => (
    <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden" aria-hidden="true">
        {[
            ['rgba(236,72,153,.45)', '-10%', '-15%', 16],
            ['rgba(124,58,237,.50)', '25%', '45%', 21],
            ['rgba(34,211,238,.30)', '60%', '-10%', 26],
        ].map(([color, top, left, time]) => (
            <span
                key={color}
                className="ed-aurora"
                style={{ top, left, background: `radial-gradient(circle, ${color}, transparent 65%)`, animationDuration: `${time}s` }}
            />
        ))}
        {Array.from({ length: 60 }, (_, i) => (
            <span
                key={i}
                className="ed-star"
                style={{ top: `${(i * 53) % 100}%`, left: `${(i * 37) % 100}%`, width: 1 + (i % 3), height: 1 + (i % 3), animationDuration: `${2 + (i % 5)}s`, animationDelay: `-${(i % 11) * 0.7}s` }}
            />
        ))}
        {[[8, 10, 0], [30, 60, 2.5], [55, 25, 5]].map(([top, left, delay]) => (
            <span key={delay} className="ed-shoot" style={{ top: `${top}%`, left: `${left}%`, animationDelay: `${delay}s` }} />
        ))}
    </div>
);

// Rendered on <body> so it covers the whole screen, including the navbar
const SuccessScreen = ({ title, onClose }) => createPortal(
    <div role="dialog" aria-modal="true" aria-label="Registration requested" className="ok-fade fixed inset-0 z-[100] grid place-items-center overflow-hidden bg-[#050b24]/95 p-6 text-center text-white">
        <style>{successStyles}</style>
        {Array.from({ length: 70 }, (_, i) => (
            <span
                key={i}
                aria-hidden="true"
                className="ok-confetti"
                style={{ left: `${(i * 41) % 100}%`, width: 8 + (i % 3) * 3, height: 12 + (i % 4) * 3, background: ['#ffd166', '#ff8c69', '#ff5d8f', '#67e8f9'][i % 4], animationDuration: `${2.5 + (i % 6) * 0.4}s`, animationDelay: `-${(i % 17) * 0.3}s` }}
            />
        ))}
        <div className="ok-pop relative">
            <svg viewBox="0 0 52 52" className="mx-auto h-32 w-32" aria-hidden="true">
                <circle cx="26" cy="26" r="25" fill="#34d399" />
                <path className="ok-tick" d="M14 27l8 8 16-17" fill="none" stroke="#050b24" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <h2 className="mt-8 text-4xl font-black sm:text-6xl">Registration requested!</h2>
            <p className="mx-auto mt-4 max-w-md text-lg text-indigo-200">Your request for {title} is waiting for admin confirmation.</p>
            <button type="button" autoFocus onClick={onClose} className="mt-8 rounded-full bg-white px-8 py-3 font-bold text-[#0b1033]">Continue</button>
        </div>
    </div>,
    document.body
);

const EventDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useContext(AuthContext);
    const [event, setEvent] = useState(null);
    const [loading, setLoading] = useState(true);
    const [bookingLoading, setBookingLoading] = useState(false);
    const [otp, setOtp] = useState('');
    const [showOTP, setShowOTP] = useState(false);
    const [error, setError] = useState('');
    const [successMsg, setSuccessMsg] = useState('');
    const [booking, setBooking] = useState(null);
    const [checking, setChecking] = useState(true);
    const [celebrate, setCelebrate] = useState(false);
    const [secondsLeft, setSecondsLeft] = useState(0);
    const otpKey = `bookingOtpExpiry:${user?._id}`; // stores only the expiry time, never the code

    useEffect(() => {
        const fetchEvent = async () => {
            try {
                const { data } = await api.get(`/events/${id}`);
                setEvent(data);
            } catch (err) {
                setError('Failed to load event details.');
            } finally {
                setLoading(false);
            }
        };
        fetchEvent();
    }, [id]);

    // Has this user already registered for this event?
    useEffect(() => {
        setBooking(null);
        // Restore the code entry box if a sent code is still valid
        setShowOTP(Number(localStorage.getItem(otpKey)) > Date.now());
        setOtp('');
        setSuccessMsg('');
        setError('');
        if (!user) {
            setChecking(false);
            return;
        }
        let ignore = false;
        setChecking(true);
        api.get('/bookings/my')
            .then(({ data }) => {
                if (ignore) return;
                const existing = data.find((b) =>
                    (b.eventId?._id || b.eventId) === id &&
                    (b.userId?._id || b.userId) === user._id && // admins receive everyone's bookings
                    b.status !== 'cancelled'
                );
                setBooking(existing || null);
            })
            .catch((err) => console.error('Error checking booking', err))
            .finally(() => !ignore && setChecking(false));
        return () => { ignore = true; };
    }, [id, user]);

    useEffect(() => {
        if (!showOTP) return;
        const tick = () => {
            const left = Math.ceil((Number(localStorage.getItem(otpKey)) - Date.now()) / 1000);
            setSecondsLeft(Math.max(left, 0));
            if (left <= 0) {
                localStorage.removeItem(otpKey);
                setShowOTP(false);
                setOtp('');
                setSuccessMsg('');
                setError('Your code expired. Please request a new one.');
            }
        };
        tick();
        const timer = setInterval(tick, 1000);
        return () => clearInterval(timer);
    }, [showOTP, otpKey]);

    const sendCode = async () => {
        await api.post('/bookings/send-otp');
        localStorage.setItem(otpKey, String(Date.now() + 5 * 60 * 1000));
        setOtp('');
        setShowOTP(true);
        setSuccessMsg('OTP sent to your email. Please verify to confirm booking.');
    };

    const resendCode = async () => {
        setBookingLoading(true);
        setError('');
        try {
            await sendCode();
        } catch (err) {
            setError(err.response?.data?.message || 'Could not send a new code');
        } finally {
            setBookingLoading(false);
        }
    };

    const handleBooking = async () => {
        if (!user) {
            navigate('/login');
            return;
        }
        setBookingLoading(true);
        setError('');
        setSuccessMsg('');

        try {
            if (!showOTP) {
                await sendCode();
            } else {
                await api.post('/bookings', { eventId: event._id, otp });
                localStorage.removeItem(otpKey);
                setShowOTP(false);
                setBooking({ status: 'pending' });
                setCelebrate(true);
                setEvent({ ...event, availableSeats: event.availableSeats - 1 });
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Booking failed');
        } finally {
            setBookingLoading(false);
        }
    };

    if (loading) return <div className={`${page} text-center text-xl`}>Loading...</div>;
    if (!event) return <div className={`${page} text-center text-xl text-rose-300`}>{error || 'Event not found'}</div>;

    const isSoldOut = event.availableSeats <= 0;
    const disabled = checking || isSoldOut || bookingLoading || (showOTP && !otp);
    const label = bookingLoading ? 'Processing...'
        : checking ? 'Checking...'
        : isSoldOut ? 'Sold out'
        : showOTP ? 'Verify OTP and confirm'
        : 'Confirm registration';

    const details = [
        {
            icon: <FaCalendarAlt />,
            title: 'Date',
            value: new Date(event.date).toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }),
        },
        { icon: <FaMapMarkerAlt />, title: 'Location', value: event.location },
        { icon: <FaChair />, title: 'Seats left', value: `${event.availableSeats} of ${event.totalSeats}` },
    ];

    return (
        <div className={page}>
            <style>{styles}</style>
            {celebrate && <SuccessScreen title={event.title} onClose={() => setCelebrate(false)} />}
            <NightSky />
            <div className="mx-auto max-w-6xl">
                <Link to="/" className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-indigo-200 hover:text-white">
                    <FaArrowLeft /> All events
                </Link>

                <header className="ed-up relative flex min-h-[22rem] items-end overflow-hidden rounded-3xl border border-white/20 bg-[#111746]">
                    {event.image && <img src={event.image} alt={event.title} className="ed-zoom absolute inset-0 h-full w-full object-cover" />}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#050b24] via-[#050b24]/50 to-transparent" />
                    <div className="relative p-6 sm:p-10">
                        <span className="rounded-full bg-amber-300 px-4 py-1 text-sm font-bold text-[#0b1033]">{event.category}</span>
                        <h1 className="mt-4 text-4xl font-black leading-tight sm:text-6xl">{event.title}</h1>
                    </div>
                </header>

                <div className="mt-8 grid items-start gap-8 lg:grid-cols-[1fr_22rem]">
                    <main className="ed-up" style={{ animationDelay: '0.4s' }}>
                        <div className="grid gap-4 sm:grid-cols-3">
                            {details.map((d, i) => (
                                <div key={d.title} className="ed-up" style={{ animationDelay: `${0.2 + i * 0.15}s` }}>
                                    <div className="h-full rounded-2xl border border-white/15 bg-white/10 p-5 transition duration-300 hover:-translate-y-2 hover:bg-white/20">
                                        <span className="mb-3 block text-2xl text-amber-300">{d.icon}</span>
                                        <p className="text-sm text-indigo-200">{d.title}</p>
                                        <p className="font-bold">{d.value}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                        <h2 className="mb-3 mt-8 text-2xl font-extrabold">About this event</h2>
                        <p className="whitespace-pre-line text-lg leading-relaxed text-indigo-100">{event.description}</p>
                    </main>

                    {/* Ticket-style booking card */}
                    <aside style={{ animationDelay: '0.3s' }} className="ed-up overflow-hidden rounded-3xl bg-white text-[#0b1033] shadow-2xl lg:sticky lg:top-24">
                        <div className="ed-flow p-6">
                            <p className="text-sm font-semibold">Ticket price</p>
                            <p className="text-4xl font-black">{event.ticketPrice === 0 ? 'Free' : `₹${event.ticketPrice}`}</p>
                        </div>
                        <div className="border-t-4 border-dashed border-[#1e1b5e] p-6">
                            {booking ? (
                                <div role="status" className="rounded-2xl bg-green-50 p-5 text-center text-green-800">
                                    <p className="text-xl font-black">
                                        {booking.status === 'confirmed' ? 'Registration confirmed' : 'Registration requested'}
                                    </p>
                                    <p className="mt-1 text-sm">
                                        {booking.status === 'confirmed' ? 'Your seat is booked.' : 'Waiting for admin confirmation.'}
                                    </p>
                                    <Link to="/dashboard" className="mt-4 inline-block font-bold underline">View my bookings</Link>
                                </div>
                            ) : (
                                <>
                                    {showOTP && (
                                        <div className="mb-4">
                                            <label htmlFor="booking-otp" className="mb-2 block text-sm font-semibold">Enter the OTP from your email</label>
                                            <input
                                                id="booking-otp"
                                                type="text"
                                                inputMode="numeric"
                                                autoComplete="one-time-code"
                                                placeholder="6-digit code"
                                                maxLength="6"
                                                value={otp}
                                                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                                                className="w-full rounded-xl border-2 border-slate-200 px-4 py-3 text-center text-xl font-bold tracking-widest focus:border-orange-400 focus:outline-none"
                                            />
                                            <div className="mt-2 flex justify-between text-sm text-slate-500">
                                                <span>Expires in {Math.floor(secondsLeft / 60)}:{String(secondsLeft % 60).padStart(2, '0')}</span>
                                                <button type="button" onClick={resendCode} disabled={bookingLoading} className="font-semibold underline">Resend code</button>
                                            </div>
                                        </div>
                                    )}
                                    <button
                                        type="button"
                                        onClick={handleBooking}
                                        disabled={disabled}
                                        className="ed-glow w-full rounded-full transition-transform enabled:hover:scale-105 enabled:active:scale-95 bg-[#0b1033] py-4 text-lg font-bold text-white hover:bg-[#1e1b5e] disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-500"
                                    >
                                        {label}
                                    </button>
                                </>
                            )}
                            {error && <p className="mt-4 rounded-xl bg-red-50 p-3 text-center font-medium text-red-600">{error}</p>}
                            {successMsg && <p className="mt-4 rounded-xl bg-green-50 p-3 text-center font-medium text-green-700">{successMsg}</p>}
                        </div>
                    </aside>
                </div>
            </div>
        </div>
    );
};

export default EventDetail;