import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import api from '../utils/axios';
import { Link, useNavigate } from 'react-router-dom';
import { FaTicketAlt, FaMapMarkerAlt, FaCheck, FaSearch } from 'react-icons/fa';

const styles = `
@keyframes ud-up { from { opacity: 0; transform: translateY(24px); } }
@keyframes ud-drift { to { transform: translate(60px, 80px) scale(1.25); } }
.ud-up { animation: ud-up .6s ease-out backwards; }
.ud-orb { position: absolute; border-radius: 50%; filter: blur(70px); animation: ud-drift 10s ease-in-out infinite alternate; }
.ud-dots { background-image: radial-gradient(rgba(109,40,217,.18) 1px, transparent 1px); background-size: 22px 22px; }
@media (prefers-reduced-motion: reduce) { .ud-up, .ud-orb { animation: none; } }
`;

const badge = {
    confirmed: 'bg-emerald-100 text-emerald-700',
    cancelled: 'bg-rose-100 text-rose-700',
    pending: 'bg-amber-100 text-amber-800',
};
const page = 'relative isolate min-h-screen overflow-hidden rounded-[2.5rem] bg-[#f6f2ff] p-4 text-gray-900 sm:p-8';
const card = 'rounded-[2rem] border border-white bg-white/80 shadow-xl shadow-violet-500/10 backdrop-blur-xl';
const format = (date, options = { day: 'numeric', month: 'short', year: 'numeric' }) => new Date(date).toLocaleDateString(undefined, options);
const money = (amount) => (amount === 0 ? 'Free' : `₹${amount}`);

// Requested -> Admin review -> Confirmed
const Progress = ({ status }) => {
    const done = status === 'confirmed' ? 3 : 1;
    return (
        <ol className="mt-4 flex items-center text-xs font-bold">
            {['Requested', 'Admin review', 'Confirmed'].map((label, i) => (
                <li key={label} className={`flex items-center ${i < 2 ? 'flex-1' : ''}`}>
                    <span className={`grid h-6 w-6 shrink-0 place-items-center rounded-full ${i < done ? 'bg-violet-600 text-white' : i === done ? 'animate-pulse bg-amber-300' : 'bg-gray-200'}`}>
                        {i < done ? <FaCheck /> : i + 1}
                    </span>
                    <span className="ml-1 hidden sm:inline">{label}</span>
                    {i < 2 && <span className={`mx-2 h-1 flex-1 rounded-full ${i + 1 < done ? 'bg-violet-600' : 'bg-gray-200'}`} />}
                </li>
            ))}
        </ol>
    );
};

const UserDashboard = () => {
    const { user } = useContext(AuthContext);
    const navigate = useNavigate();
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all');
    const [search, setSearch] = useState('');

    useEffect(() => {
        if (!user) {
            navigate('/login');
            return;
        }
        fetchBookings();
    }, [user, navigate]);

    const fetchBookings = async () => {
        try {
            const { data } = await api.get('/bookings/my');
            setBookings(data);
        } catch (error) {
            console.error('Error fetching bookings', error);
        } finally {
            setLoading(false);
        }
    };

    const cancelBooking = async (id) => {
        if (window.confirm('Are you sure you want to cancel this booking request?')) {
            try {
                await api.delete(`/bookings/${id}`);
                fetchBookings();
            } catch (error) {
                alert(error.response?.data?.message || 'Error cancelling booking');
            }
        }
    };

    if (loading) return <div className={`${page} pt-32 text-center text-xl`}>Loading dashboard...</div>;

    const count = (status) => bookings.filter((b) => b.status === status).length;
    const shown = bookings.filter((b) =>
        (filter === 'all' || b.status === filter) &&
        (b.eventId?.title || '').toLowerCase().includes(search.toLowerCase())
    );
    const today = new Date().setHours(0, 0, 0, 0);
    const next = bookings
        .filter((b) => b.status !== 'cancelled' && b.eventId && new Date(b.eventId.date) >= today)
        .sort((a, b) => new Date(a.eventId.date) - new Date(b.eventId.date))[0];
    const spent = bookings
        .filter((b) => b.status === 'confirmed' && b.paymentStatus === 'paid')
        .reduce((sum, b) => sum + b.amount, 0);
    const daysLeft = next ? Math.ceil((new Date(next.eventId.date) - today) / 86400000) : 0;

    return (
        <div className={page}>
            <style>{styles}</style>
            <div className="ud-dots pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
                <div className="ud-orb -left-24 top-0 h-96 w-96 bg-pink-300/70" />
                <div className="ud-orb right-0 top-40 h-96 w-96 bg-violet-300/70" style={{ animationDelay: '-4s' }} />
                <div className="ud-orb bottom-0 left-1/3 h-80 w-80 bg-sky-200" style={{ animationDelay: '-7s' }} />
            </div>

            <div className="mx-auto grid max-w-6xl items-start gap-6 lg:grid-cols-[18rem_1fr]">
                <aside className={`${card} ud-up p-6 text-center lg:sticky lg:top-24`}>
                    <div className="mx-auto grid h-24 w-24 place-items-center rounded-full bg-gradient-to-br from-pink-500 to-violet-600 text-4xl font-black uppercase text-white ring-8 ring-violet-100">
                        {user?.name?.charAt(0)}
                    </div>
                    <h1 className="mt-4 text-2xl font-black">{user?.name}</h1>
                    <p className="break-all text-sm text-gray-500">{user?.email}</p>
                    <dl className="mt-6 space-y-3 border-t border-violet-100 pt-5 text-sm">
                        {[['Total bookings', bookings.length], ['Confirmed', count('confirmed')], ['Pending', count('pending')], ['Total paid', `₹${spent}`]].map(([label, value]) => (
                            <div key={label} className="flex justify-between">
                                <dt className="text-gray-500">{label}</dt>
                                <dd className="font-black">{value}</dd>
                            </div>
                        ))}
                    </dl>
                    <Link to="/" className="mt-6 block rounded-2xl bg-gray-900 py-3 font-bold text-white hover:bg-violet-700">Browse events</Link>
                </aside>

                <main className="space-y-6">
                    {next && (
                        <Link to={`/events/${next.eventId._id}`} className="ud-up flex flex-wrap items-center justify-between gap-4 rounded-[2rem] bg-gradient-to-r from-violet-700 to-pink-500 p-7 text-white shadow-2xl shadow-violet-500/30 transition hover:-translate-y-1">
                            <div>
                                <p className="text-sm font-bold text-pink-100">Your next event ({next.status})</p>
                                <h2 className="my-1 text-3xl font-black">{next.eventId.title}</h2>
                                <p>{format(next.eventId.date, { weekday: 'long', day: 'numeric', month: 'long' })}</p>
                            </div>
                            <div className="rounded-3xl bg-white px-6 py-4 text-center text-gray-900">
                                <p className="text-4xl font-black">{daysLeft > 0 ? daysLeft : 'Today'}</p>
                                {daysLeft > 0 && <p className="text-xs font-bold">{daysLeft === 1 ? 'day to go' : 'days to go'}</p>}
                            </div>
                        </Link>
                    )}

                    <div className={`${card} flex flex-wrap items-center justify-between gap-3 p-4`}>
                        <div className="flex flex-wrap gap-2">
                            {['all', 'confirmed', 'pending', 'cancelled'].map((f) => (
                                <button key={f} type="button" aria-pressed={filter === f} onClick={() => setFilter(f)} className={`rounded-full px-4 py-2 text-sm font-bold capitalize ${filter === f ? 'bg-gray-900 text-white' : 'hover:bg-violet-100'}`}>
                                    {f} ({f === 'all' ? bookings.length : count(f)})
                                </button>
                            ))}
                        </div>
                        <label className="flex items-center gap-2 rounded-full border border-violet-200 bg-white px-4 py-2">
                            <FaSearch className="text-violet-500" />
                            <input type="text" aria-label="Search your bookings" placeholder="Search bookings" value={search} onChange={(e) => setSearch(e.target.value)} className="w-36 bg-transparent text-sm focus:outline-none" />
                        </label>
                    </div>

                    {shown.length === 0 && (
                        <div className={`${card} py-16 text-center`}>
                            <FaTicketAlt className="mx-auto mb-4 -rotate-12 text-5xl text-violet-400" />
                            <p className="text-xl font-bold">{bookings.length === 0 ? "You haven't booked any events yet." : 'No bookings match.'}</p>
                        </div>
                    )}

                    {shown.map((b, i) => (
                        <article key={b._id} className={`${card} ud-up flex flex-col overflow-hidden sm:flex-row`} style={{ animationDelay: `${Math.min(i, 8) * 0.08}s` }}>
                            <div className="flex items-center justify-center gap-2 bg-gray-900 p-5 text-white sm:w-32 sm:flex-col sm:gap-0">
                                {b.eventId ? (
                                    <>
                                        <span className="text-4xl font-black">{format(b.eventId.date, { day: 'numeric' })}</span>
                                        <span className="font-bold text-pink-400">{format(b.eventId.date, { month: 'short' })}</span>
                                        <span className="text-xs text-gray-400">{format(b.eventId.date, { year: 'numeric' })}</span>
                                    </>
                                ) : <FaTicketAlt className="text-3xl" />}
                            </div>

                            <div className="flex-1 p-6">
                                <div className="flex flex-wrap items-start justify-between gap-2">
                                    <h3 className="text-xl font-black">{b.eventId?.title || 'Event no longer available'}</h3>
                                    <span className={`rounded-full px-3 py-1 text-xs font-bold capitalize ${badge[b.status]}`}>{b.status}</span>
                                </div>
                                {b.eventId?.location && <p className="mt-1 flex items-center gap-2 text-sm text-gray-600"><FaMapMarkerAlt className="text-pink-500" />{b.eventId.location}</p>}

                                <dl className="mt-4 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
                                    {[
                                        ['Amount', money(b.amount)],
                                        ['Payment', b.paymentStatus?.replace('_', ' ') || 'Not set'],
                                        ['Requested', format(b.bookedAt)],
                                        ['Reference', b._id.slice(-6).toUpperCase()],
                                    ].map(([label, value]) => (
                                        <div key={label}>
                                            <dt className="text-gray-500">{label}</dt>
                                            <dd className="font-bold capitalize">{value}</dd>
                                        </div>
                                    ))}
                                </dl>

                                {b.status !== 'cancelled' && <Progress status={b.status} />}

                                <div className="mt-5 flex justify-end gap-3 border-t-2 border-dashed border-violet-100 pt-4 text-sm font-bold">
                                    {b.status !== 'cancelled' && (
                                        <button type="button" onClick={() => cancelBooking(b._id)} className="rounded-full px-4 py-2 text-rose-600 hover:bg-rose-50">Cancel booking</button>
                                    )}
                                    {b.eventId && <Link to={`/events/${b.eventId._id}`} className="rounded-full bg-violet-600 px-5 py-2 text-white hover:bg-violet-700">View event</Link>}
                                </div>
                            </div>
                        </article>
                    ))}
                </main>
            </div>
        </div>
    );
};

export default UserDashboard;