import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/axios';
import { FaMapMarkerAlt, FaSearch, FaArrowRight } from 'react-icons/fa';

const styles = `
@keyframes hm-up { from { opacity: 0; transform: translateY(30px); } }
@keyframes hm-bob { 50% { transform: translateY(-18px); } }
@keyframes hm-spin { to { transform: rotate(360deg); } }
.hm-up { animation: hm-up .7s ease-out backwards; }
.hm-bob { animation: hm-bob 5s ease-in-out infinite; }
.hm-spin { animation: hm-spin 20s linear infinite; }
@media (prefers-reduced-motion: reduce) { .hm-up, .hm-bob, .hm-spin { animation: none; } }
`;

const day = (date, options) => new Date(date).toLocaleDateString(undefined, options);
const price = (event) => (event.ticketPrice === 0 ? 'Free' : `₹${event.ticketPrice}`);
const fill = 'bg-gradient-to-br from-pink-400 to-violet-500';

const Poster = ({ event, className }) =>
    event?.image
        ? <img src={event.image} alt={event.title} className={`object-cover ${className}`} />
        : <div className={`${fill} ${className}`} />;

const Home = () => {
    const [events, setEvents] = useState([]);
    const [search, setSearch] = useState('');
    const [category, setCategory] = useState('All');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const timer = setTimeout(async () => {
            try {
                const { data } = await api.get(`/events?search=${encodeURIComponent(search)}`);
                setEvents(data);
            } catch (error) {
                console.error('Error fetching events:', error);
            } finally {
                setLoading(false);
            }
        }, 400);
        return () => clearTimeout(timer);
    }, [search]);

    const categories = ['All', ...new Set(events.map((e) => e.category).filter(Boolean))];
    const active = categories.includes(category) ? category : 'All';
    const shown = active === 'All' ? events : events.filter((e) => e.category === active);

    return (
        <div className="min-h-screen overflow-hidden rounded-[2.5rem] bg-[#faf7ff] text-gray-900">
            <style>{styles}</style>

            <section className="grid items-center gap-10 px-6 py-16 lg:grid-cols-2 lg:px-14">
                <div className="hm-up">
                    <h1 className="text-5xl font-black leading-[1.05] tracking-tight md:text-7xl">
                        Live it.<br />Don’t just<br />
                        <span className="bg-gradient-to-r from-pink-500 to-violet-600 bg-clip-text text-transparent">scroll past it.</span>
                    </h1>
                    <p className="mt-5 max-w-md text-lg text-gray-600">Concerts, conferences and workshops, all in one place.</p>
                    <label className="mt-8 flex max-w-lg items-center gap-3 rounded-full bg-white px-6 shadow-xl shadow-violet-500/15 focus-within:ring-4 focus-within:ring-violet-300">
                        <FaSearch className="text-violet-500" />
                        <input type="text" aria-label="Search events by title" placeholder="Search events..." value={search} onChange={(e) => setSearch(e.target.value)} className="w-full bg-transparent py-5 text-lg focus:outline-none" />
                    </label>
                </div>

                <div className="relative hidden h-[28rem] lg:block" aria-hidden="true">
                    <div className="hm-spin absolute left-1/2 top-1/2 -ml-48 -mt-48 h-96 w-96 rounded-full border-[3px] border-dashed border-violet-300" />
                    {['left-4 top-6 -rotate-6', 'right-2 top-24 rotate-6', 'left-28 bottom-0 rotate-2'].map((position, i) => (
                        <div key={position} className={`absolute ${position}`}>
                            <div className="hm-bob rounded-3xl bg-white p-3 shadow-2xl" style={{ animationDelay: `-${i * 1.7}s` }}>
                                <Poster event={events[i]} className="h-44 w-56 rounded-2xl" />
                                <p className="mt-2 w-56 truncate font-bold">{events[i]?.title || 'Your next event'}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            <section className="px-6 pb-16 lg:px-14">
                <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
                    <h2 className="text-4xl font-black">What’s on</h2>
                    <div className="flex flex-wrap gap-2">
                        {categories.map((c) => (
                            <button key={c} type="button" aria-pressed={active === c} onClick={() => setCategory(c)} className={`rounded-full px-5 py-2 text-sm font-bold ${active === c ? 'bg-gray-900 text-white' : 'bg-white hover:bg-violet-100'}`}>{c}</button>
                        ))}
                    </div>
                </div>

                {loading ? (
                    <p className="py-20 text-center text-xl">Loading events...</p>
                ) : shown.length === 0 ? (
                    <p className="py-20 text-center text-xl text-gray-500">No events found. Try another title.</p>
                ) : (
                    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                        {shown.map((event, i) => (
                            <div key={event._id} className="hm-up" style={{ animationDelay: `${Math.min(i, 8) * 0.1}s` }}>
                                <Link to={`/events/${event._id}`} className="group relative block h-[26rem] overflow-hidden rounded-[2rem] shadow-lg transition duration-300 hover:-translate-y-2 hover:shadow-2xl hover:shadow-violet-500/30">
                                    <Poster event={event} className="h-full w-full transition duration-700 group-hover:scale-110" />
                                    <div className="absolute inset-0 bg-gradient-to-t from-gray-950 via-gray-950/40 to-transparent" />
                                    <div className="absolute left-4 top-4 rounded-2xl bg-white px-4 py-2 text-center">
                                        <p className="text-2xl font-black leading-none">{day(event.date, { day: 'numeric' })}</p>
                                        <p className="text-xs font-bold text-pink-500">{day(event.date, { month: 'short' })}</p>
                                    </div>
                                    <span className="absolute right-4 top-4 rounded-full bg-amber-300 px-4 py-1 font-black">{price(event)}</span>
                                    <div className="absolute inset-x-0 bottom-0 p-6 text-white">
                                        <p className="text-sm font-bold text-pink-300">{event.category}</p>
                                        <h3 className="text-2xl font-black">{event.title}</h3>
                                        <p className="mt-2 flex items-center gap-2 text-sm"><FaMapMarkerAlt />{event.location}</p>
                                        <p className="mt-3 flex items-center justify-between text-sm">
                                            <span>{event.availableSeats > 0 ? `${event.availableSeats} seats left` : 'Sold out'}</span>
                                            <span className="grid h-10 w-10 place-items-center rounded-full bg-white text-gray-900 transition group-hover:-rotate-45"><FaArrowRight /></span>
                                        </p>
                                    </div>
                                </Link>
                            </div>
                        ))}
                    </div>
                )}
            </section>

            <footer className="bg-gray-900 px-6 py-10 text-center text-white">
                <p className="text-2xl font-black">Go<span className="text-pink-400">Vibe</span></p>
                <p className="mt-2 text-sm text-gray-400">&copy; {new Date().getFullYear()} GoVibe. All rights reserved.</p>
            </footer>
        </div>
    );
};

export default Home;