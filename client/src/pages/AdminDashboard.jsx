import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import api from '../utils/axios';
import { useNavigate } from 'react-router-dom';
import { FaRupeeSign, FaUsers, FaHourglassHalf, FaCalendarAlt, FaPlus, FaTrash, FaCheck, FaTimes } from 'react-icons/fa';

const styles = `
@keyframes ad-up { from { opacity: 0; transform: translateY(24px); } }
@keyframes ad-drift { to { transform: translate(60px, 80px) scale(1.25); } }
.ad-up { animation: ad-up .5s ease-out backwards; }
.ad-orb { position: absolute; border-radius: 50%; filter: blur(70px); animation: ad-drift 10s ease-in-out infinite alternate; }
.ad-dots { background-image: radial-gradient(rgba(109,40,217,.18) 1px, transparent 1px); background-size: 22px 22px; }
@media (prefers-reduced-motion: reduce) { .ad-up, .ad-orb { animation: none; } }
`;

const emptyForm = { title: '', description: '', date: '', location: '', category: '', totalSeats: '', ticketPrice: '', image: '' };
const fields = [
    ['title', 'Event title', 'text'], ['category', 'Category (Tech, Music)', 'text'],
    ['date', 'Date', 'date'], ['location', 'Location', 'text'],
    ['totalSeats', 'Total seats', 'number'], ['ticketPrice', 'Ticket price (0 for free)', 'number'],
];
const input = 'w-full rounded-2xl border-2 border-violet-100 bg-white px-4 py-3 text-gray-900 focus:border-violet-500 focus:outline-none';
const card = 'rounded-[2rem] border border-white bg-white/80 shadow-xl shadow-violet-500/10 backdrop-blur-xl';
const badge = { confirmed: 'bg-emerald-100 text-emerald-700', cancelled: 'bg-rose-100 text-rose-700', pending: 'bg-amber-100 text-amber-800' };
const page = 'relative isolate min-h-screen overflow-hidden rounded-[2.5rem] bg-[#f6f2ff] p-4 text-gray-900 sm:p-8';
const format = (date) => new Date(date).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });

// Counts up to the target number
const CountUp = ({ to }) => {
    const [value, setValue] = useState(0);

    useEffect(() => {
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            setValue(to);
            return;
        }
        let frame;
        const start = performance.now();
        const tick = (now) => {
            const progress = Math.min((now - start) / 900, 1);
            setValue(Math.round(to * progress));
            if (progress < 1) frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(frame);
    }, [to]);

    return value.toLocaleString('en-IN');
};

const AdminDashboard = () => {
    const { user } = useContext(AuthContext);
    const navigate = useNavigate();
    const [events, setEvents] = useState([]);
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showEventForm, setShowEventForm] = useState(false);
    const [formData, setFormData] = useState(emptyForm);
    const [tab, setTab] = useState('bookings');
    const [filter, setFilter] = useState('all');
    const [search, setSearch] = useState('');

    useEffect(() => {
        if (!user || user.role !== 'admin') {
            navigate('/login');
            return;
        }
        fetchData();
    }, [user, navigate]);

    const fetchData = async () => {
        try {
            const [eventsRes, bookingsRes] = await Promise.all([
                api.get('/events'),
                api.get('/bookings/my') // Admin gets all bookings
            ]);
            setEvents(eventsRes.data);
            setBookings(bookingsRes.data);
        } catch (error) {
            console.error('Error fetching admin data', error);
        } finally {
            setLoading(false);
        }
    };

    const run = async (request, fallback) => {
        try {
            await request();
            await fetchData();
            return true;
        } catch (error) {
            alert(error.response?.data?.message || fallback);
            return false;
        }
    };

    const handleCreateEvent = async (e) => {
        e.preventDefault();
        if (await run(() => api.post('/events', formData), 'Error creating event')) {
            setShowEventForm(false);
            setFormData(emptyForm);
        }
    };

    const handleDeleteEvent = (id) => {
        if (window.confirm('Are you sure you want to delete this event?')) {
            run(() => api.delete(`/events/${id}`), 'Error deleting event');
        }
    };

    const handleConfirmBooking = (id, paymentStatus) =>
        run(() => api.put(`/bookings/${id}/confirm`, { paymentStatus }), 'Error confirming booking');

    const handleCancelBooking = (id) => {
        if (window.confirm("Cancel this user's booking request?")) {
            run(() => api.delete(`/bookings/${id}`), 'Error cancelling booking');
        }
    };

    const change = (name) => (e) => setFormData({ ...formData, [name]: e.target.value });

    if (loading) return <div className={`${page} pt-32 text-center text-xl`}>Loading admin panel...</div>;

    const paid = bookings.filter((b) => b.paymentStatus === 'paid' && b.status === 'confirmed');
    const count = (status) => bookings.filter((b) => b.status === status).length;
    const pending = count('pending');
    const query = search.toLowerCase();
    const matches = (...values) => values.some((v) => (v || '').toLowerCase().includes(query));
    const shown = bookings.filter((b) => (filter === 'all' || b.status === filter) && matches(b.eventId?.title, b.userId?.name, b.userId?.email));
    const shownEvents = events.filter((e) => matches(e.title, e.category, e.location));
    const totalSeats = events.reduce((sum, e) => sum + Number(e.totalSeats || 0), 0);
    const openSeats = events.reduce((sum, e) => sum + Number(e.availableSeats || 0), 0);
    const filled = totalSeats ? Math.round(((totalSeats - openSeats) / totalSeats) * 100) : 0;
    const stats = [
        { label: 'Revenue (₹)', value: paid.reduce((sum, b) => sum + b.amount, 0), icon: <FaRupeeSign />, color: 'bg-emerald-200' },
        { label: 'Paid clients', value: new Set(paid.map((b) => b.userId?._id)).size, icon: <FaUsers />, color: 'bg-sky-200' },
        { label: 'Pending requests', value: pending, icon: <FaHourglassHalf />, color: 'bg-amber-200' },
        { label: 'Events', value: events.length, icon: <FaCalendarAlt />, color: 'bg-pink-200' },
    ];

    return (
        <div className={page}>
            <style>{styles}</style>
            <div className="ad-dots pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
                <div className="ad-orb -left-24 top-0 h-96 w-96 bg-pink-300/70" />
                <div className="ad-orb right-0 top-40 h-96 w-96 bg-violet-300/70" style={{ animationDelay: '-4s' }} />
                <div className="ad-orb bottom-0 left-1/3 h-80 w-80 bg-sky-200" style={{ animationDelay: '-7s' }} />
            </div>

            <div className="mx-auto grid max-w-7xl items-start gap-6 lg:grid-cols-[17rem_1fr]">
                <aside className={`${card} ad-up p-6 lg:sticky lg:top-24`}>
                    <div className="grid h-16 w-16 place-items-center rounded-2xl bg-gradient-to-br from-pink-500 to-violet-600 text-2xl font-black uppercase text-white">{user?.name?.charAt(0)}</div>
                    <h1 className="mt-4 text-2xl font-black">Admin control room</h1>
                    <p className="text-sm font-bold">{user?.name}</p>
                    <p className="break-all text-sm text-gray-500">{user?.email}</p>
                    <nav className="mt-6 space-y-2">
                        {[['bookings', 'Booking requests', bookings.length], ['events', 'All events', events.length]].map(([key, label, total]) => (
                            <button key={key} type="button" onClick={() => setTab(key)} className={`flex w-full justify-between rounded-2xl px-4 py-3 font-bold ${tab === key ? 'bg-gray-900 text-white' : 'hover:bg-violet-100'}`}>
                                {label}<span>{total}</span>
                            </button>
                        ))}
                    </nav>
                    <button type="button" onClick={() => setShowEventForm(!showEventForm)} className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-pink-500 to-violet-600 py-3 font-bold text-white">
                        {showEventForm ? <><FaTimes /> Close form</> : <><FaPlus /> New event</>}
                    </button>
                    <div className="mt-6 border-t border-violet-100 pt-4">
                        <p className="flex justify-between text-sm font-bold"><span>Seats filled</span><span>{filled}%</span></p>
                        <div className="mt-2 h-3 rounded-full bg-violet-100"><div className="h-3 rounded-full bg-violet-600" style={{ width: `${filled}%` }} /></div>
                        <p className="mt-1 text-xs text-gray-500">{openSeats} of {totalSeats} seats open</p>
                    </div>
                </aside>

                <main className="space-y-6">
                    <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
                        {stats.map((st, i) => (
                            <div key={st.label} className={`${card} ad-up p-5`} style={{ animationDelay: `${i * 0.1}s` }}>
                                <span className={`mb-3 grid h-11 w-11 place-items-center rounded-xl text-lg ${st.color}`}>{st.icon}</span>
                                <p className="text-3xl font-black"><CountUp to={st.value} /></p>
                                <p className="text-sm text-gray-500">{st.label}</p>
                            </div>
                        ))}
                    </div>

                    {showEventForm && (
                        <form onSubmit={handleCreateEvent} className={`${card} ad-up grid gap-4 p-6 md:grid-cols-2`}>
                            <h2 className="text-2xl font-black md:col-span-2">Create a new event</h2>
                            {fields.map(([name, label, type]) => (
                                <label key={name} className="text-sm font-bold">
                                    {label}
                                    <input required type={type} min={type === 'number' ? 0 : undefined} className={`${input} mt-1`} value={formData[name]} onChange={change(name)} />
                                </label>
                            ))}
                            <input type="text" aria-label="Image URL" placeholder="Image URL (direct link)" className={`${input} md:col-span-2`} value={formData.image} onChange={change('image')} />
                            {formData.image && <img src={formData.image} alt="Preview" className="h-48 w-full rounded-2xl object-cover md:col-span-2" />}
                            <textarea required aria-label="Event description" placeholder="Event description" className={`${input} h-32 md:col-span-2`} value={formData.description} onChange={change('description')} />
                            <button type="submit" className="rounded-2xl bg-gray-900 py-3 font-bold text-white md:col-span-2">Publish event</button>
                        </form>
                    )}

                    <div className={`${card} flex flex-wrap items-center justify-between gap-3 p-4`}>
                        {tab === 'bookings' ? (
                            <div className="flex flex-wrap gap-2">
                                {['all', 'pending', 'confirmed', 'cancelled'].map((f) => (
                                    <button key={f} type="button" aria-pressed={filter === f} onClick={() => setFilter(f)} className={`rounded-full px-4 py-2 text-sm font-bold capitalize ${filter === f ? 'bg-gray-900 text-white' : 'hover:bg-violet-100'}`}>
                                        {f} ({f === 'all' ? bookings.length : count(f)})
                                    </button>
                                ))}
                            </div>
                        ) : <p className="px-2 font-bold">{shownEvents.length} events</p>}
                        <input type="text" aria-label="Search" placeholder={tab === 'bookings' ? 'Search name, email, event' : 'Search events'} value={search} onChange={(e) => setSearch(e.target.value)} className="rounded-full border border-violet-200 bg-white px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400" />
                    </div>

                    {tab === 'bookings' ? (
                        <>
                            {shown.length === 0 && <p className={`${card} py-12 text-center font-bold`}>No bookings to show.</p>}
                            {shown.map((b) => (
                                <article key={b._id} className={`${card} ad-up p-6`}>
                                    <div className="flex flex-wrap items-start justify-between gap-2">
                                        <div>
                                            <h3 className="text-xl font-black">{b.eventId?.title || 'Deleted event'}</h3>
                                            <p className="font-bold">{b.userId?.name} <span className="font-normal text-gray-500">{b.userId?.email}</span></p>
                                        </div>
                                        <span className={`rounded-full px-3 py-1 text-xs font-bold capitalize ${badge[b.status]}`}>{b.status}</span>
                                    </div>
                                    <dl className="mt-4 grid grid-cols-2 gap-3 text-sm md:grid-cols-5">
                                        {[
                                            ['Amount', b.amount === 0 ? 'Free' : `₹${b.amount}`],
                                            ['Payment', b.paymentStatus?.replace('_', ' ') || 'Not set'],
                                            ['Requested', format(b.bookedAt)],
                                            ['Seats left', b.eventId ? `${b.eventId.availableSeats} of ${b.eventId.totalSeats}` : 'Not available'],
                                            ['Reference', b._id.slice(-6).toUpperCase()],
                                        ].map(([label, value]) => (
                                            <div key={label}><dt className="text-gray-500">{label}</dt><dd className="font-bold capitalize">{value}</dd></div>
                                        ))}
                                    </dl>
                                    {b.status === 'pending' && (
                                        <div className="mt-5 flex flex-wrap justify-end gap-2 border-t-2 border-dashed border-violet-100 pt-4 text-sm font-bold">
                                            <button type="button" onClick={() => handleCancelBooking(b._id)} className="rounded-full px-4 py-2 text-rose-600 hover:bg-rose-50">Reject</button>
                                            <button type="button" onClick={() => handleConfirmBooking(b._id, 'not_paid')} className="rounded-full border-2 border-violet-200 px-4 py-2 hover:bg-violet-100">Approve unpaid</button>
                                            <button type="button" onClick={() => handleConfirmBooking(b._id, 'paid')} className="flex items-center gap-2 rounded-full bg-emerald-600 px-5 py-2 text-white hover:bg-emerald-700"><FaCheck /> Approve as paid</button>
                                        </div>
                                    )}
                                </article>
                            ))}
                        </>
                    ) : (
                        <>
                            {shownEvents.length === 0 && <p className={`${card} py-12 text-center font-bold`}>No events to show.</p>}
                            {shownEvents.map((event) => (
                                <article key={event._id} className={`${card} ad-up flex flex-col overflow-hidden sm:flex-row`}>
                                    {event.image
                                        ? <img src={event.image} alt={event.title} className="h-40 w-full object-cover sm:h-auto sm:w-44" />
                                        : <div className="h-24 bg-gradient-to-br from-pink-400 to-violet-500 sm:h-auto sm:w-44" />}
                                    <div className="flex-1 p-6">
                                        <p className="text-sm font-bold text-pink-600">{event.category}</p>
                                        <h3 className="text-xl font-black">{event.title}</h3>
                                        <p className="text-sm text-gray-600">{format(event.date)}, {event.location}</p>
                                        <p className="mt-2 text-sm font-bold">{event.ticketPrice === 0 ? 'Free' : `₹${event.ticketPrice}`}, {event.availableSeats} of {event.totalSeats} seats left</p>
                                        <div className="mt-2 h-2 rounded-full bg-violet-100"><div className="h-2 rounded-full bg-violet-600" style={{ width: `${event.totalSeats ? (event.availableSeats / event.totalSeats) * 100 : 0}%` }} /></div>
                                        <div className="mt-4 text-right">
                                            <button type="button" onClick={() => handleDeleteEvent(event._id)} className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-bold text-rose-600 hover:bg-rose-50"><FaTrash /> Delete</button>
                                        </div>
                                    </div>
                                </article>
                            ))}
                        </>
                    )}
                </main>
            </div>
        </div>
    );
};

export default AdminDashboard;