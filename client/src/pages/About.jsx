import React, { useState } from "react";
import { Link } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import { useContext } from "react";

import {
  FaArrowRight,
  FaCalendarAlt,
  FaTicketAlt,
  FaUsers,
  FaMusic,
  FaLaptopCode,
  FaPalette,
  FaHeart,
  FaCheckCircle,
  FaMapMarkerAlt,
  FaChevronDown,
  FaStar,
  FaCompass,
  FaMobileAlt,
  FaShieldAlt,
  FaBolt,
  FaGlobe,
  FaRegLightbulb,
  FaQuoteLeft,
} from "react-icons/fa";

const categories = [
  {
    name: "Music",
    description: "Concerts, live performances and unforgettable nights.",
    icon: FaMusic,
    image:
      "https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=900&q=85",
    color: "from-purple-500 to-pink-500",
  },
  {
    name: "Technology",
    description: "Tech meetups, conferences and innovation events.",
    icon: FaLaptopCode,
    image:
      "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=900&q=85",
    color: "from-blue-500 to-cyan-500",
  },
  {
    name: "Arts & Culture",
    description: "Art exhibitions, workshops and creative experiences.",
    icon: FaPalette,
    image:
      "https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=900&q=85",
    color: "from-orange-500 to-red-500",
  },
  {
    name: "Community",
    description: "Meet people, build connections and share experiences.",
    icon: FaHeart,
    image:
      "https://images.unsplash.com/photo-1511632765486-a01980e01a18?auto=format&fit=crop&w=900&q=85",
    color: "from-green-500 to-teal-500",
  },
];

const faqs = [
  {
    question: "What is GoVibe?",
    answer:
      "GoVibe is an event discovery and booking platform that helps people explore upcoming events, find experiences they love and manage their bookings in one place.",
  },
  {
    question: "How can I discover events?",
    answer:
      "Visit the Events page to browse available events. You can explore different experiences and open an event to view its details.",
  },
  {
    question: "How do I book an event?",
    answer:
      "Open the event you are interested in, review its details and follow the booking process available on the event page.",
  },
  {
    question: "Can I manage my bookings?",
    answer:
      "Yes. Logged-in users can visit their dashboard to access the booking information and features available to their account.",
  },
  {
    question: "Can I organize events on GoVibe?",
    answer:
      "Event organizers with the appropriate admin access can manage event information through the admin dashboard.",
  },
];

const features = [
  {
    icon: FaCompass,
    title: "Discover Events",
    description:
      "Explore different categories and find experiences that match your interests.",
  },
  {
    icon: FaTicketAlt,
    title: "Easy Booking",
    description:
      "Follow a simple booking process and keep your event details organized.",
  },
  {
    icon: FaMobileAlt,
    title: "Anytime Access",
    description:
      "Explore GoVibe from your desktop, tablet or mobile device.",
  },
  {
    icon: FaShieldAlt,
    title: "Organized Experience",
    description:
      "Access your account and manage your event-related information conveniently.",
  },
];

const steps = [
  {
    number: "01",
    title: "Discover",
    description:
      "Browse events across different categories and find something exciting.",
    icon: FaCompass,
  },
  {
    number: "02",
    title: "Book",
    description:
      "Choose an event, review its details and complete the booking process.",
    icon: FaTicketAlt,
  },
  {
    number: "03",
    title: "Experience",
    description:
      "Get ready to enjoy memorable experiences and connect with people.",
    icon: FaStar,
  },
];

export default function About() {
  const { user } = useContext(AuthContext);

  const [activeCategory, setActiveCategory] = useState("Music");
  const [activeStep, setActiveStep] = useState(0);
  const [openFaq, setOpenFaq] = useState(0);

  const dashboardPath =
    user?.role === "admin" ? "/admin" : "/dashboard";

  return (
    <div className="min-h-screen overflow-hidden bg-[#080b14] text-white">

      {/* Animations */}
      <style>{`
        @keyframes ab-fade {
          from {
            opacity: 0;
            transform: translateY(35px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes ab-float {
          0%, 100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-15px);
          }
        }

        @keyframes ab-pulse {
          0%, 100% {
            opacity: 0.45;
            transform: scale(1);
          }
          50% {
            opacity: 0.8;
            transform: scale(1.12);
          }
        }

        @keyframes ab-slide {
          from {
            transform: translateX(-30px);
            opacity: 0;
          }
          to {
            transform: translateX(0);
            opacity: 1;
          }
        }

        .ab-fade {
          animation: ab-fade 0.8s ease-out both;
        }

        .ab-float {
          animation: ab-float 5s ease-in-out infinite;
        }

        .ab-pulse {
          animation: ab-pulse 5s ease-in-out infinite;
        }

        .ab-slide {
          animation: ab-slide 0.8s ease-out both;
        }

        .ab-glass {
          background: rgba(255, 255, 255, 0.055);
          border: 1px solid rgba(255, 255, 255, 0.10);
          backdrop-filter: blur(18px);
        }

        .ab-gradient-text {
          background: linear-gradient(90deg, #a78bfa, #ec4899, #60a5fa);
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
        }

        .ab-image {
          transition: transform 0.7s ease;
        }

        .ab-image:hover {
          transform: scale(1.07);
        }

        html {
          scroll-behavior: smooth;
        }

        @media (prefers-reduced-motion: reduce) {
          .ab-fade, .ab-float, .ab-pulse, .ab-slide {
            animation: none !important;
          }

          .ab-image {
            transition: none;
          }
        }
      `}</style>

      {/* Background effects */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="ab-pulse absolute -left-40 top-20 h-96 w-96 rounded-full bg-purple-600/20 blur-[120px]" />
        <div className="ab-pulse absolute -right-40 top-[35%] h-96 w-96 rounded-full bg-pink-600/15 blur-[120px]" />
        <div className="absolute bottom-0 left-1/3 h-96 w-96 rounded-full bg-blue-600/10 blur-[120px]" />
      </div>

      {/* HERO */}
      <section className="relative px-5 pb-24 pt-20 sm:px-8 lg:px-16 lg:pt-28">
        <div className="mx-auto grid max-w-7xl items-center gap-16 lg:grid-cols-2">

          <div className="ab-fade relative z-10">
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-purple-400/30 bg-purple-500/10 px-4 py-2 text-sm text-purple-300">
              <FaStar className="text-yellow-400" />
              More than events. It's experiences.
            </div>

            <h1 className="max-w-2xl text-5xl font-black leading-[1.12] tracking-tight sm:text-6xl lg:text-7xl">
              Make Every
              <span className="ab-gradient-text block">
                Moment
              </span>
              Count.
            </h1>

            <p className="mt-7 max-w-xl text-base leading-8 text-gray-400 sm:text-lg">
              Welcome to GoVibe — your destination for discovering
              exciting events, connecting with people and creating
              unforgettable memories. Find experiences that inspire you.
            </p>

            <div className="mt-9 flex flex-wrap gap-4">
              <Link
                to="/"
                className="group inline-flex items-center gap-3 rounded-full bg-gradient-to-r from-purple-600 to-pink-600 px-7 py-4 font-semibold shadow-lg shadow-purple-900/30 transition hover:-translate-y-1 hover:shadow-purple-500/30"
              >
                Explore Events
                <FaArrowRight className="transition group-hover:translate-x-1" />
              </Link>

              {user ? (
                <Link
                  to={dashboardPath}
                  className="inline-flex items-center gap-3 rounded-full border border-white/15 px-7 py-4 font-semibold transition hover:border-purple-400 hover:bg-white/5"
                >
                  My Dashboard
                  <FaArrowRight />
                </Link>
              ) : (
                <Link
                  to="/register"
                  className="inline-flex items-center gap-3 rounded-full border border-white/15 px-7 py-4 font-semibold transition hover:border-purple-400 hover:bg-white/5"
                >
                  Get Started
                  <FaArrowRight />
                </Link>
              )}
            </div>

            <div className="mt-12 flex flex-wrap items-center gap-8">
              <div>
                <h3 className="text-3xl font-bold">Discover</h3>
                <p className="mt-1 text-sm text-gray-500">New experiences</p>
              </div>

              <div className="h-12 w-px bg-white/15" />

              <div>
                <h3 className="text-3xl font-bold">Connect</h3>
                <p className="mt-1 text-sm text-gray-500">With people</p>
              </div>

              <div className="h-12 w-px bg-white/15" />

              <div>
                <h3 className="text-3xl font-bold">Celebrate</h3>
                <p className="mt-1 text-sm text-gray-500">Every moment</p>
              </div>
            </div>
          </div>

          {/* Hero image collage */}
          <div className="ab-fade relative mx-auto w-full max-w-xl">
            <div className="absolute -inset-5 rounded-[40px] bg-gradient-to-br from-purple-600/20 to-pink-600/20 blur-2xl" />

            <div className="relative grid grid-cols-2 gap-4">

              <div className="space-y-4 pt-12">
                <div className="group overflow-hidden rounded-3xl border border-white/10">
                  <img
                    src="https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=700&q=85"
                    alt="People enjoying a live music festival"
                    className="ab-image h-64 w-full object-cover"
                  />
                </div>

                <div className="ab-glass rounded-2xl p-5">
                  <div className="flex items-center gap-3">
                    <div className="rounded-xl bg-purple-500/20 p-3 text-purple-300">
                      <FaCalendarAlt size={22} />
                    </div>
                    <div>
                      <p className="font-bold">Find Your Event</p>
                      <p className="text-xs text-gray-400">Your next adventure awaits</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div className="ab-glass rounded-2xl p-5">
                  <div className="flex items-center gap-3">
                    <div className="rounded-xl bg-pink-500/20 p-3 text-pink-300">
                      <FaUsers size={22} />
                    </div>
                    <div>
                      <p className="font-bold">Meet People</p>
                      <p className="text-xs text-gray-400">Create connections</p>
                    </div>
                  </div>
                </div>

                <div className="overflow-hidden rounded-3xl border border-white/10">
                  <img
                    src="https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=700&q=85"
                    alt="Colorful event lights and celebration"
                    className="ab-image h-80 w-full object-cover"
                  />
                </div>

                <div className="overflow-hidden rounded-3xl border border-white/10">
                  <img
                    src="https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=700&q=85"
                    alt="People attending a special event"
                    className="ab-image h-48 w-full object-cover"
                  />
                </div>
              </div>
            </div>

            <div className="ab-glass ab-float absolute -bottom-7 left-0 rounded-2xl p-4 shadow-2xl sm:-left-10">
              <div className="flex items-center gap-3">
                <div className="rounded-full bg-green-500/20 p-3 text-green-400">
                  <FaCheckCircle size={22} />
                </div>
                <div>
                  <p className="font-bold">Your Next Experience</p>
                  <p className="text-xs text-gray-400">Starts with EventOra</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* MISSION */}
      <section className="relative border-y border-white/5 bg-white/[0.025] px-5 py-24 sm:px-8 lg:px-16">
        <div className="mx-auto grid max-w-7xl items-center gap-14 lg:grid-cols-2">

          <div className="relative">
            <div className="overflow-hidden rounded-[32px]">
              <img
                src="https://images.unsplash.com/photo-1511578314322-379010b8ad2a?auto=format&fit=crop&w=1200&q=85"
                alt="Audience attending a conference"
                loading="lazy"
                className="ab-image h-[420px] w-full object-cover"
              />
            </div>

            <div className="ab-glass absolute -bottom-7 -right-4 max-w-xs rounded-2xl p-5 sm:right-6">
              <FaQuoteLeft className="mb-3 text-2xl text-purple-400" />
              <p className="text-sm leading-6 text-gray-300">
                Great experiences begin with discovering something new.
              </p>
            </div>
          </div>

          <div>
            <p className="mb-4 text-sm font-bold uppercase tracking-[0.3em] text-purple-400">
              Who We Are
            </p>

            <h2 className="text-4xl font-black leading-tight sm:text-5xl">
              Bringing People
              <span className="ab-gradient-text block">
                Together.
              </span>
            </h2>

            <p className="mt-7 leading-8 text-gray-400">
              We believe that some of life's best memories are created
              when people come together. Whether it's a music concert,
              technology conference, creative workshop or community
              gathering, every event brings a new opportunity.
            </p>

            <p className="mt-5 leading-8 text-gray-400">
              GoVibe is designed to make discovering and exploring
              events easier. Our goal is to bring event discovery and
              booking information together in one convenient platform.
            </p>

            <div className="mt-8 space-y-4">
              {[
                "Explore different types of events",
                "Discover experiences that match your interests",
                "Keep your event information organized",
              ].map((item, index) => (
                <div key={index} className="flex items-center gap-3">
                  <FaCheckCircle className="shrink-0 text-purple-400" />
                  <span className="text-gray-300">{item}</span>
                </div>
              ))}
            </div>
          </div>

        </div>
      </section>

      {/* CATEGORIES */}
      <section className="relative px-5 py-24 sm:px-8 lg:px-16">
        <div className="mx-auto max-w-7xl">

          <div className="mb-12 text-center">
            <p className="mb-4 text-sm font-bold uppercase tracking-[0.3em] text-purple-400">
              Explore Possibilities
            </p>

            <h2 className="text-4xl font-black sm:text-5xl">
              Find Your Kind of
              <span className="ab-gradient-text"> Experience</span>
            </h2>

            <p className="mx-auto mt-5 max-w-2xl leading-7 text-gray-400">
              From energetic music festivals to inspiring tech events,
              explore experiences that make every moment special.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {categories.map((category) => {
              const Icon = category.icon;
              const isActive = activeCategory === category.name;

              return (
                <button
                  key={category.name}
                  onClick={() => setActiveCategory(category.name)}
                  className={`group overflow-hidden rounded-3xl border text-left transition duration-300 hover:-translate-y-2 ${
                    isActive
                      ? "border-purple-400 shadow-xl shadow-purple-900/20"
                      : "border-white/10 hover:border-white/30"
                  }`}
                >
                  <div className="relative h-52 overflow-hidden">
                    <img
                      src={category.image}
                      alt={`${category.name} events`}
                      loading="lazy"
                      className="ab-image h-full w-full object-cover"
                    />

                    <div className="absolute inset-0 bg-gradient-to-t from-[#080b14] via-transparent to-transparent" />

                    <div className={`absolute bottom-4 left-4 rounded-xl bg-gradient-to-r ${category.color} p-3 text-white`}>
                      <Icon size={22} />
                    </div>
                  </div>

                  <div className="bg-[#111522] p-6">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xl font-bold">{category.name}</h3>
                      <FaArrowRight
                        className={`transition ${
                          isActive
                            ? "translate-x-1 text-purple-400"
                            : "text-gray-500 group-hover:translate-x-1"
                        }`}
                      />
                    </div>

                    <p className="mt-3 text-sm leading-6 text-gray-400">
                      {category.description}
                    </p>

                    {isActive && (
                      <p className="mt-4 text-xs font-semibold text-purple-400">
                        Currently selected
                      </p>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="mt-8 text-center">
            <Link
              to="/"
              className="inline-flex items-center gap-2 font-semibold text-purple-400 transition hover:text-pink-400"
            >
              Explore available events
              <FaArrowRight />
            </Link>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="relative border-y border-white/5 bg-white/[0.025] px-5 py-24 sm:px-8 lg:px-16">
        <div className="mx-auto max-w-7xl">

          <div className="mb-14 text-center">
            <p className="mb-4 text-sm font-bold uppercase tracking-[0.3em] text-purple-400">
              Simple Process
            </p>

            <h2 className="text-4xl font-black sm:text-5xl">
              How GoVibe
              <span className="ab-gradient-text"> Works</span>
            </h2>

            <p className="mt-5 text-gray-400">
              Three simple steps to get closer to your next experience.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {steps.map((step, index) => {
              const Icon = step.icon;
              const isActive = activeStep === index;

              return (
                <button
                  key={step.number}
                  onClick={() => setActiveStep(index)}
                  className={`rounded-3xl border p-8 text-left transition duration-300 hover:-translate-y-2 ${
                    isActive
                      ? "border-purple-400 bg-purple-500/10"
                      : "border-white/10 bg-white/[0.025] hover:bg-white/[0.05]"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-5xl font-black text-white/10">
                      {step.number}
                    </span>

                    <div className="rounded-2xl bg-purple-500/15 p-4 text-purple-300">
                      <Icon size={25} />
                    </div>
                  </div>

                  <h3 className="mt-7 text-2xl font-bold">
                    {step.title}
                  </h3>

                  <p className="mt-4 leading-7 text-gray-400">
                    {step.description}
                  </p>

                  <div className="mt-7 flex items-center gap-2 text-sm font-semibold text-purple-400">
                    {isActive ? "Selected" : "Learn more"}
                    <FaArrowRight />
                  </div>
                </button>
              );
            })}
          </div>

          <div className="ab-glass mt-8 rounded-3xl p-7 text-center">
            <p className="text-sm uppercase tracking-widest text-purple-400">
              Step {activeStep + 1}
            </p>
            <h3 className="mt-3 text-2xl font-bold">
              {steps[activeStep].title} with GoVibe
            </h3>
            <p className="mx-auto mt-3 max-w-xl leading-7 text-gray-400">
              {steps[activeStep].description}
            </p>
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section className="relative px-5 py-24 sm:px-8 lg:px-16">
        <div className="mx-auto max-w-7xl">

          <div className="mb-14 max-w-2xl">
            <p className="mb-4 text-sm font-bold uppercase tracking-[0.3em] text-purple-400">
              Why GoVibe
            </p>

            <h2 className="text-4xl font-black sm:text-5xl">
              Everything You Need,
              <span className="ab-gradient-text block">
                In One Place.
              </span>
            </h2>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((feature, index) => {
              const Icon = feature.icon;

              return (
                <div
                  key={feature.title}
                  className="ab-glass group rounded-3xl p-7 transition duration-300 hover:-translate-y-2 hover:border-purple-400/40"
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  <div className="mb-7 inline-flex rounded-2xl bg-gradient-to-br from-purple-500/20 to-pink-500/20 p-4 text-purple-300 transition group-hover:scale-110">
                    <Icon size={27} />
                  </div>

                  <h3 className="text-xl font-bold">{feature.title}</h3>

                  <p className="mt-4 text-sm leading-7 text-gray-400">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* QUOTE / IMAGE */}
      <section className="relative px-5 py-10 sm:px-8 lg:px-16">
        <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[35px]">
          <img
            src="https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1800&q=85"
            alt="A crowd enjoying a live concert"
            loading="lazy"
            className="absolute inset-0 h-full w-full object-cover"
          />

          <div className="absolute inset-0 bg-gradient-to-r from-[#080b14]/95 via-[#080b14]/75 to-[#080b14]/50" />

          <div className="relative max-w-3xl px-8 py-20 sm:px-14 sm:py-28">
            <FaQuoteLeft className="mb-7 text-4xl text-purple-400" />

            <h2 className="text-3xl font-black leading-tight sm:text-5xl">
              "Life is made of moments.
              <span className="ab-gradient-text"> Make them memorable."</span>
            </h2>

            <p className="mt-7 text-lg text-gray-300">
              Discover something new. Meet someone new. Experience something
              unforgettable.
            </p>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="relative px-5 py-24 sm:px-8 lg:px-16">
        <div className="mx-auto grid max-w-7xl gap-14 lg:grid-cols-2">

          <div>
            <p className="mb-4 text-sm font-bold uppercase tracking-[0.3em] text-purple-400">
              Got Questions?
            </p>

            <h2 className="text-4xl font-black sm:text-5xl">
              Frequently Asked
              <span className="ab-gradient-text block">Questions</span>
            </h2>

            <p className="mt-6 max-w-md leading-8 text-gray-400">
              Find answers to common questions about discovering events,
              using GoVibe and managing your account.
            </p>

            <div className="mt-9 overflow-hidden rounded-3xl">
              <img
                src="https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=1000&q=85"
                alt="People collaborating and sharing ideas"
                loading="lazy"
                className="ab-image h-64 w-full object-cover"
              />
            </div>
          </div>

          <div className="space-y-4">
            {faqs.map((faq, index) => {
              const isOpen = openFaq === index;

              return (
                <div
                  key={index}
                  className={`overflow-hidden rounded-2xl border transition ${
                    isOpen
                      ? "border-purple-400/50 bg-purple-500/[0.07]"
                      : "border-white/10 bg-white/[0.025]"
                  }`}
                >
                  <button
                    onClick={() =>
                      setOpenFaq(isOpen ? -1 : index)
                    }
                    aria-expanded={isOpen}
                    className="flex w-full items-center justify-between gap-5 p-6 text-left"
                  >
                    <span className="font-semibold sm:text-lg">
                      {faq.question}
                    </span>

                    <FaChevronDown
                      className={`shrink-0 text-purple-400 transition-transform duration-300 ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  <div
                    className={`grid transition-all duration-300 ${
                      isOpen
                        ? "grid-rows-[1fr]"
                        : "grid-rows-[0fr]"
                    }`}
                  >
                    <div className="overflow-hidden">
                      <p className="px-6 pb-6 leading-7 text-gray-400">
                        {faq.answer}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

        </div>
      </section>

      {/* FINAL CTA */}
      <section className="relative px-5 pb-24 pt-10 sm:px-8 lg:px-16">
        <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[35px] border border-purple-400/20 bg-gradient-to-br from-purple-700/30 via-[#17112d] to-pink-700/20 px-7 py-16 text-center sm:px-14 sm:py-20">

          <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-purple-500/20 blur-[90px]" />
          <div className="absolute -bottom-20 -left-20 h-64 w-64 rounded-full bg-pink-500/20 blur-[90px]" />

          <div className="relative">
            <div className="mx-auto mb-7 flex h-16 w-16 items-center justify-center rounded-2xl bg-white/10 text-purple-300">
              <FaRegLightbulb size={30} />
            </div>

            <h2 className="text-4xl font-black sm:text-5xl">
              Ready for Your Next
              <span className="ab-gradient-text block">
                Great Experience?
              </span>
            </h2>

            <p className="mx-auto mt-6 max-w-2xl leading-8 text-gray-300">
              Don't just hear about amazing events. Discover them, explore
              them and become a part of the experience with GoVibe.
            </p>

            <div className="mt-9 flex flex-wrap justify-center gap-4">
              <Link
                to="/"
                className="group inline-flex items-center gap-3 rounded-full bg-white px-8 py-4 font-bold text-[#111522] transition hover:-translate-y-1 hover:bg-purple-100"
              >
                Explore Events
                <FaArrowRight className="transition group-hover:translate-x-1" />
              </Link>

              {!user && (
                <Link
                  to="/register"
                  className="inline-flex items-center gap-3 rounded-full border border-white/30 px-8 py-4 font-semibold transition hover:bg-white/10"
                >
                  Create Account
                  <FaUsers />
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="relative border-t border-white/10 px-5 py-10 sm:px-8 lg:px-16">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-5 sm:flex-row">

          <Link to="/" className="text-2xl font-black tracking-tight">
            Go<span className="text-purple-400">Vibe</span>
            <span className="ml-2 text-xs font-normal text-gray-500">
              Discover. Connect. Experience.
            </span>
          </Link>

          <div className="flex flex-wrap justify-center gap-6 text-sm text-gray-400">
            <Link to="/" className="transition hover:text-purple-400">
              Events
            </Link>
            <Link to="/about" className="transition hover:text-purple-400">
              About
            </Link>
            {user ? (
              <Link to={dashboardPath} className="transition hover:text-purple-400">
                Dashboard
              </Link>
            ) : (
              <Link to="/login" className="transition hover:text-purple-400">
                Login
              </Link>
            )}
          </div>

          <p className="text-center text-xs text-gray-500">
            © {new Date().getFullYear()} GoVibe. All rights reserved.
          </p>
        </div>
      </footer>

    </div>
  );
}