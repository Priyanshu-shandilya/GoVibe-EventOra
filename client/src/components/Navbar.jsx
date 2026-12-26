
import React, { useContext, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import useAutoLogout from '../hooks/useAutoLogout';
import { FaTicketAlt } from 'react-icons/fa';

const styles = `
@keyframes eo-pop { from { opacity: 0; transform: scale(0) rotate(-180deg); } }
@keyframes eo-letter { from { opacity: 0; transform: translateY(100%) rotate(12deg); } }
@keyframes eo-left { to { transform: translateX(-101%); } }
@keyframes eo-right { to { transform: translateX(101%); } }
@keyframes eo-out { to { opacity: 0; transform: scale(1.4); } }

.eo-curtain {
    position: absolute;
    top: 0;
    bottom: 0;
    width: 50.5%;
    background: #111827;
    animation: .7s cubic-bezier(.8,0,.2,1) 1.9s forwards;
}

.eo-pop {
    animation: eo-pop .8s cubic-bezier(.2,1.4,.4,1) backwards;
}

.eo-letter {
    display: inline-block;
    animation: eo-letter .5s cubic-bezier(.2,1.5,.4,1) backwards;
}

.eo-center {
    animation: eo-out .4s ease-in 1.7s forwards;
}
`;

const Intro = () => {
    const [show, setShow] = useState(
        () =>
            !sessionStorage.getItem('eo-intro') &&
            !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );

    const finish = () => {
        sessionStorage.setItem('eo-intro', '1');
        setShow(false);
    };

    useEffect(() => {
        if (!show) return;

        const timer = setTimeout(finish, 2600);

        return () => clearTimeout(timer);
    }, [show]);

    if (!show) return null;

    return createPortal(
        <div
            onClick={finish}
            className="fixed inset-0 z-[200] overflow-hidden"
            aria-hidden="true"
        >
            <style>{styles}</style>

            <div
                className="eo-curtain left-0"
                style={{ animationName: 'eo-left' }}
            />

            <div
                className="eo-curtain right-0"
                style={{ animationName: 'eo-right' }}
            />

            <div className="eo-center absolute inset-0 flex flex-col items-center justify-center gap-5 text-white">

                <span className="eo-pop grid h-24 w-24 place-items-center rounded-3xl bg-gradient-to-br from-pink-500 to-violet-500 text-5xl shadow-2xl shadow-pink-500/50">
                    <FaTicketAlt />
                </span>

                <span className="flex overflow-hidden text-5xl font-black md:text-7xl">
                    {'GoVibe'.split('').map((letter, i) => (
                        <span
                            key={i}
                            className={`eo-letter ${
                                i > 4 ? 'text-pink-400' : ''
                            }`}
                            style={{
                                animationDelay: `${0.4 + i * 0.08}s`
                            }}
                        >
                            {letter}
                        </span>
                    ))}
                </span>
            </div>
        </div>,
        document.body
    );
};

const floatStyles = `
@keyframes nv-float {
    50% { transform: translateY(-5px); }
}

.nv-float {
    animation: nv-float 4s ease-in-out infinite;
}

.nv-float:hover,
.nv-float:focus-within {
    animation-play-state: paused;
}

@media (prefers-reduced-motion: reduce) {
    .nv-float { animation: none; }
}
`;

const linkClass = ({ isActive }) =>
    `block rounded-full px-4 py-2 text-center text-sm font-bold transition lg:text-base ${
        isActive
            ? 'bg-gray-900 text-white'
            : 'text-gray-600 hover:bg-violet-100'
    }`;

const Navbar = () => {

    const { user, logout } = useContext(AuthContext);

    const navigate = useNavigate();
    const { pathname } = useLocation();

    const [menu, setMenu] = useState(false);
    const [profile, setProfile] = useState(false);
    const [scrolled, setScrolled] = useState(false);

    // AUTOMATIC LOGOUT AFTER 15 MINUTES OF INACTIVITY
    useAutoLogout(
        !!user,
        logout,
        15 * 60 * 1000
    );

    // Close menus whenever the route changes
    useEffect(() => {
        setMenu(false);
        setProfile(false);
    }, [pathname]);

    // Navbar scroll animation
    useEffect(() => {
        const onScroll = () => {
            setScrolled(window.scrollY > 20);
        };

        window.addEventListener('scroll', onScroll, {
            passive: true
        });

        return () => {
            window.removeEventListener('scroll', onScroll);
        };
    }, []);

    // Manual logout
    const handleLogout = () => {
        setMenu(false);
        setProfile(false);

        logout();

        navigate('/login', { replace: true });
    };

    const dashboard =
        user?.role === 'admin' ? '/admin' : '/dashboard';

    // Navigation links
    const links = (
        <>
            <NavLink to="/" end className={linkClass}>
                Events
            </NavLink>

            <NavLink to="/about" className={linkClass}>
                About
            </NavLink>

            {user ? (
                <NavLink to={dashboard} className={linkClass}>
                    Dashboard
                </NavLink>
            ) : (
                <>
                    <NavLink to="/login" className={linkClass}>
                        Login
                    </NavLink>

                    <Link
                        to="/register"
                        className="block rounded-full bg-gradient-to-r from-pink-500 to-violet-600 px-5 py-2 text-center text-sm font-bold text-white lg:text-base"
                    >
                        Sign Up
                    </Link>
                </>
            )}
        </>
    );

    return (
        <header className="sticky top-3 z-50 my-3 px-3 sm:top-4">

            <Intro />

            <style>{floatStyles}</style>

            <div className="nv-float mx-auto w-full max-w-6xl lg:w-[92%]">

                <nav
                    className={`relative rounded-[2rem] border border-violet-100 bg-white/90 px-3 backdrop-blur-xl transition-all duration-300 ${
                        scrolled
                            ? 'py-1.5 shadow-2xl shadow-violet-500/30'
                            : 'py-2.5 shadow-lg shadow-violet-500/15 lg:py-3'
                    }`}
                >

                    <div className="flex items-center justify-between gap-3">

                        {/* EventOra Logo - Opens About Page */}
                        <Link
                            to="/about"
                            className="flex items-center gap-2 text-xl font-black text-gray-900 lg:text-2xl"
                        >
                            <span className="grid h-10 w-10 place-items-center rounded-full bg-gradient-to-br from-pink-500 to-violet-600 text-white">
                                <FaTicketAlt aria-hidden="true" />
                            </span>

                            <span>
                                Go<span className="text-pink-500">Vibe</span>
                            </span>
                        </Link>

                        {/* Desktop Navigation */}
                        <div className="ml-auto hidden items-center gap-1 md:flex lg:gap-2">
                            {links}
                        </div>

                        {/* User Profile Button */}
                        {user && (
                            <button
                                type="button"
                                aria-label="Your profile"
                                aria-expanded={profile}
                                onClick={() => {
                                    setProfile(!profile);
                                    setMenu(false);
                                }}
                                className="ml-auto grid h-10 w-10 shrink-0 place-items-center rounded-full bg-violet-600 font-black uppercase text-white md:ml-0"
                            >
                                {user.name?.charAt(0)}
                            </button>
                        )}

                        {/* Mobile Menu Button */}
                        <button
                            type="button"
                            aria-label="Menu"
                            aria-expanded={menu}
                            onClick={() => {
                                setMenu(!menu);
                                setProfile(false);
                            }}
                            className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-gray-900 text-xl text-white md:hidden"
                        >
                            {menu ? '✕' : '☰'}
                        </button>

                    </div>

                    {/* Mobile Navigation */}
                    {menu && (
                        <div className="mt-3 space-y-1 border-t border-violet-100 py-3 md:hidden">
                            {links}
                        </div>
                    )}

                    {/* Profile Dropdown */}
                    {profile && user && (
                        <div className="absolute right-0 top-full mt-3 w-72 max-w-full rounded-3xl border border-violet-100 bg-white p-5 text-gray-900 shadow-2xl">

                            <p className="truncate text-lg font-black">
                                {user.name}
                            </p>

                            <p className="break-all text-sm text-gray-500">
                                {user.email}
                            </p>

                            <p className="mt-1 text-sm capitalize text-violet-600">
                                {user.role} account
                            </p>

                            <Link
                                to={dashboard}
                                onClick={() => setProfile(false)}
                                className="mt-4 block font-bold"
                            >
                                {user.role === 'admin'
                                    ? 'Admin dashboard'
                                    : 'My bookings'}
                            </Link>

                            <button
                                type="button"
                                onClick={handleLogout}
                                className="mt-2 font-bold text-rose-600"
                            >
                                Logout
                            </button>

                        </div>
                    )}

                </nav>
            </div>
        </header>
    );
};

export default Navbar;
