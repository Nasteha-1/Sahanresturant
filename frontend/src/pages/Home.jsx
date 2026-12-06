import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FiArrowRight,
  FiStar,
  FiCheckCircle,
  FiTruck,
  FiClock,
  FiMapPin,
  FiAward,
  FiHeart,
  FiPhone,
} from 'react-icons/fi';
import { FaQuoteLeft } from 'react-icons/fa';
import SectionHeading from '../components/SectionHeading';
import FoodCard from '../components/FoodCard';
import { foodApi, categoryApi } from '../services';
import { useSettings } from '../context/SettingsContext';
import { usePageTitle } from '../hooks/usePageTitle';
import { resolveImageUrl, asArray } from '../utils/format';

const Stars = ({ count = 5 }) => (
  <div className="flex items-center gap-1 text-gold-400">
    {Array.from({ length: count }).map((_, index) => (
      <FiStar key={index} className="h-4 w-4 fill-current" />
    ))}
  </div>
);

const TESTIMONIALS = [
  {
    name: 'Amina Yusuf',
    role: 'Regular guest',
    quote:
      'The Somali Bariis Iskukaris tastes exactly like home. Every visit feels warm, welcoming and truly special.',
  },
  {
    name: 'Daniel Reed',
    role: 'Food lover',
    quote:
      'Beautiful atmosphere, outstanding service and the best ribeye in town. Sahan has quickly become my favourite spot.',
  },
  {
    name: 'Sara Hassan',
    role: 'Ordered online',
    quote:
      'Ordering online was effortless and the food arrived hot and beautifully packed. Taste the difference indeed!',
  },
];

const Home = () => {
  usePageTitle('Home');
  const { settings } = useSettings();
  const [featured, setFeatured] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const [foodsRes, categoriesRes] = await Promise.all([
          foodApi.list({ featured: 'true', limit: 6 }),
          categoryApi.list(),
        ]);
        if (!active) return;
        setFeatured(asArray(foodsRes.data?.data));
        setCategories(asArray(categoriesRes.data?.data));
      } catch {
        if (active) setError('Unable to load the menu right now. Please try again shortly.');
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div>
      {/* HERO */}
      <section className="relative min-h-[92vh] w-full overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=2000&q=80"
          alt="Elegant restaurant dining"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-hero-overlay" />
        <div className="absolute inset-0 bg-forest-950/30" />
        <div className="container-app relative flex min-h-[92vh] flex-col justify-center py-28">
          <div className="max-w-2xl animate-fade-up">
            <span className="inline-flex items-center gap-2 rounded-full border border-gold-400/40 bg-white/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.25em] text-gold-200 backdrop-blur">
              <FiAward className="h-4 w-4" /> Authentic · Fresh · Memorable
            </span>
            <h1 className="mt-6 font-display text-5xl font-bold leading-[1.05] text-cream-50 sm:text-6xl lg:text-7xl">
              Discover the Taste of <span className="text-gold-400">Excellence.</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-cream-100/85">
              {settings.tagline} At Sahan Restaurant we celebrate the rich flavours of Somali
              cuisine alongside beloved classics — prepared with fresh ingredients, warm
              hospitality and a passion for perfection.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-4">
              <Link to="/menu" className="btn-gold px-8 py-4 text-base">
                Order Now <FiArrowRight className="h-5 w-5" />
              </Link>
              <Link
                to="/menu"
                className="btn border border-cream-100/40 px-8 py-4 text-base text-cream-50 hover:bg-cream-50 hover:text-forest-900"
              >
                Explore Menu
              </Link>
            </div>
            <div className="mt-10 flex flex-wrap items-center gap-8 text-cream-100/80">
              <div className="flex items-center gap-3">
                <Stars />
                <span className="text-sm font-medium">4.9 / 5 · 1,200+ reviews</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <FiTruck className="h-5 w-5 text-gold-400" /> Fast delivery
              </div>
              <div className="flex items-center gap-2 text-sm">
                <FiClock className="h-5 w-5 text-gold-400" /> Open daily
              </div>
            </div>
          </div>
        </div>

        {/* Floating info card */}
        <div className="absolute bottom-0 right-0 hidden w-full max-w-md translate-y-1/3 animate-float rounded-tl-3xl bg-cream-50 p-6 shadow-card lg:block">
          <div className="flex items-center gap-4">
            <img
              src="https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=400&q=80"
              alt="Signature dish"
              className="h-20 w-20 rounded-2xl object-cover"
            />
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-gold-600">
                Chef's signature
              </p>
              <p className="font-display text-lg font-semibold text-forest-900">
                Somali Bariis Iskukaris
              </p>
              <p className="text-sm text-charcoal-500">Spiced rice & tender beef · $15.00</p>
            </div>
          </div>
        </div>
      </section>

      {/* QUICK FEATURES */}
      <section className="relative z-10 -mt-10 lg:-mt-16">
        <div className="container-app">
          <div className="grid gap-4 rounded-3xl border border-forest-900/5 bg-white p-6 shadow-card sm:grid-cols-2 lg:grid-cols-4 lg:p-8">
            {[
              { icon: FiTruck, title: 'Fast Delivery', text: 'Hot & fresh to your door' },
              { icon: FiHeart, title: 'Made with Love', text: 'Fresh, local ingredients' },
              { icon: FiAward, title: 'Authentic Recipes', text: 'Traditional Somali flavours' },
              { icon: FiPhone, title: 'Easy Ordering', text: 'Order online in minutes' },
            ].map((feature) => {
              const Icon = feature.icon;
              return (
                <div key={feature.title} className="flex items-start gap-4">
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-forest-800/10 text-forest-800">
                    <Icon className="h-6 w-6" />
                  </span>
                  <div>
                    <p className="font-semibold text-forest-900">{feature.title}</p>
                    <p className="text-sm text-charcoal-500">{feature.text}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* FEATURED DISHES */}
      <section className="container-app py-20">
        <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">
          <SectionHeading
            eyebrow="Featured Dishes"
            title="Our most-loved plates"
            description="Hand-picked favourites our guests keep coming back for. Each dish is prepared fresh to order."
          />
          <Link to="/menu" className="btn-outline shrink-0">
            View Full Menu <FiArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {loading ? (
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <div key={index} className="card overflow-hidden">
                <div className="skeleton aspect-[4/3] w-full rounded-none" />
                <div className="space-y-3 p-5">
                  <div className="skeleton h-5 w-2/3" />
                  <div className="skeleton h-4 w-full" />
                  <div className="skeleton h-4 w-1/2" />
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <p className="mt-10 rounded-2xl bg-red-50 px-5 py-4 text-sm text-red-700">{error}</p>
        ) : featured.length === 0 ? (
          <p className="mt-10 rounded-2xl bg-forest-800/5 px-5 py-10 text-center text-charcoal-500">
            Our featured dishes are being refreshed. Browse the full menu to see everything we
            offer.
          </p>
        ) : (
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((food) => (
              <FoodCard key={food.id} food={food} />
            ))}
          </div>
        )}
      </section>

      {/* CATEGORIES */}
      <section className="bg-forest-900 py-20 text-cream-50">
        <div className="container-app">
          <SectionHeading
            eyebrow="Explore Our Menu"
            title="Popular categories"
            description="From hearty breakfasts to traditional Somali feasts, there is something for every craving."
            align="center"
            light
          />
          <div className="mt-12 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {(categories.length
              ? categories.slice(0, 8)
              : [
                  { id: '1', name: 'Breakfast', slug: 'breakfast' },
                  { id: '2', name: 'Lunch', slug: 'lunch' },
                  { id: '3', name: 'Dinner', slug: 'dinner' },
                  { id: '4', name: 'Traditional Somali Food', slug: 'traditional-somali-food' },
                ]
            ).map((category) => (
              <Link
                key={category.id}
                to={`/menu?category=${category.slug}`}
                className="group relative overflow-hidden rounded-3xl border border-white/10 bg-white/5"
              >
                <div className="aspect-square w-full overflow-hidden">
                  <img
                    src={resolveImageUrl(category.imageUrl)}
                    alt={category.name}
                    loading="lazy"
                    className="h-full w-full object-cover opacity-80 transition duration-700 group-hover:scale-110 group-hover:opacity-100"
                  />
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-forest-950 via-forest-950/30 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-4">
                  <p className="font-display text-base font-semibold leading-tight text-cream-50 sm:text-lg">
                    {category.name}
                  </p>
                  <span className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-gold-300">
                    Explore <FiArrowRight className="h-3 w-3" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ABOUT */}
      <section className="container-app grid items-center gap-12 py-24 lg:grid-cols-2">
        <div className="relative">
          <div className="overflow-hidden rounded-[2rem] shadow-card">
            <img
              src="https://images.unsplash.com/photo-1552566626-52f8b828add9?auto=format&fit=crop&w=1200&q=80"
              alt="Sahan Restaurant interior"
              className="h-[26rem] w-full object-cover"
            />
          </div>
          <div className="absolute -bottom-8 -right-4 hidden w-56 rounded-3xl bg-gold-500 p-6 text-forest-950 shadow-gold sm:block">
            <p className="font-display text-4xl font-bold">12+</p>
            <p className="mt-1 text-sm font-semibold">Years of serving unforgettable meals</p>
          </div>
          <div className="absolute -left-4 -top-6 hidden rounded-2xl bg-white p-4 shadow-card sm:block">
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-full bg-forest-800/10 text-forest-800">
                <FiCheckCircle className="h-5 w-5" />
              </span>
              <div>
                <p className="text-sm font-bold text-forest-900">Fresh daily</p>
                <p className="text-xs text-charcoal-500">Locally sourced</p>
              </div>
            </div>
          </div>
        </div>

        <div>
          <SectionHeading
            eyebrow="Our Story"
            title="A taste of home, plated with elegance."
            description="Sahan Restaurant began with a simple belief: great food brings people together. Inspired by the warmth of Somali hospitality, we blend time-honoured family recipes with modern culinary craft."
          />
          <ul className="mt-6 space-y-3">
            {[
              'Authentic recipes made from scratch every day',
              'Premium, fresh ingredients sourced locally',
              'Warm, welcoming dining and reliable delivery',
            ].map((item) => (
              <li key={item} className="flex items-start gap-3 text-sm text-charcoal-600">
                <FiCheckCircle className="mt-0.5 h-5 w-5 shrink-0 text-gold-500" />
                {item}
              </li>
            ))}
          </ul>
          <div className="mt-8 flex flex-wrap gap-4">
            <Link to="/about" className="btn-primary">
              Learn More About Us
            </Link>
            <Link to="/contact" className="btn-ghost">
              Visit Us <FiMapPin className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="bg-cream-100 py-20">
        <div className="container-app">
          <SectionHeading
            eyebrow="Testimonials"
            title="Loved by our guests"
            description="Real words from the people who make our restaurant what it is."
            align="center"
          />
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {TESTIMONIALS.map((testimonial) => (
              <figure
                key={testimonial.name}
                className="relative flex h-full flex-col rounded-3xl border border-forest-900/5 bg-white p-7 shadow-soft"
              >
                <FaQuoteLeft className="h-7 w-7 text-gold-300" />
                <blockquote className="mt-4 flex-1 text-sm leading-relaxed text-charcoal-600">
                  "{testimonial.quote}"
                </blockquote>
                <figcaption className="mt-6 border-t border-forest-900/10 pt-5">
                  <div className="flex items-center gap-3">
                    <span className="grid h-11 w-11 place-items-center rounded-full bg-forest-800 font-display text-lg font-bold text-cream-50">
                      {testimonial.name.charAt(0)}
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-forest-900">{testimonial.name}</p>
                      <p className="text-xs text-charcoal-400">{testimonial.role}</p>
                    </div>
                    <div className="ml-auto">
                      <Stars />
                    </div>
                  </div>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="container-app py-20">
        <div className="relative overflow-hidden rounded-[2.5rem] bg-forest-900 px-8 py-16 text-center shadow-card sm:px-16">
          <img
            src="https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1600&q=80"
            alt=""
            aria-hidden="true"
            className="absolute inset-0 h-full w-full object-cover opacity-20"
          />
          <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-gold-500/20 blur-3xl" />
          <div className="relative mx-auto max-w-2xl">
            <span className="eyebrow justify-center text-gold-300">Hungry yet?</span>
            <h2 className="mt-4 font-display text-4xl font-bold text-cream-50 sm:text-5xl">
              Your table — or doorstep — awaits.
            </h2>
            <p className="mt-4 text-cream-100/80">
              Order online for delivery or pickup and taste the difference for yourself.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-4">
              <Link to="/menu" className="btn-gold px-8 py-4 text-base">
                Order Now <FiArrowRight className="h-5 w-5" />
              </Link>
              <a
                href={`tel:${settings.phone}`}
                className="btn border border-cream-100/40 px-8 py-4 text-base text-cream-50 hover:bg-cream-50 hover:text-forest-900"
              >
                <FiPhone className="h-5 w-5" /> Call {settings.phone}
              </a>
            </div>
            <p className="mt-6 text-sm text-cream-100/70">
              {settings.address} · {settings.openingHours}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
