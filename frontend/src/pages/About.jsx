import { Link } from 'react-router-dom';
import {
  FiArrowRight,
  FiCheckCircle,
  FiTarget,
  FiEye,
  FiHeart,
  FiAward,
  FiUsers,
  FiCoffee,
} from 'react-icons/fi';
import SectionHeading from '../components/SectionHeading';
import { usePageTitle } from '../hooks/usePageTitle';

const VALUES = [
  {
    icon: FiHeart,
    title: 'Hospitality First',
    text: 'Every guest is family. We greet you with warmth and serve you with genuine care.',
  },
  {
    icon: FiCoffee,
    title: 'Authentic Flavour',
    text: 'Recipes inspired by generations of Somali cooking, made fresh from scratch daily.',
  },
  {
    icon: FiAward,
    title: 'Uncompromising Quality',
    text: 'We source premium ingredients and never cut corners on the food we serve.',
  },
  {
    icon: FiUsers,
    title: 'Community Roots',
    text: 'Proudly local. We support nearby suppliers and give back to the community that raised us.',
  },
];

const STATS = [
  { value: '12+', label: 'Years of service' },
  { value: '45k+', label: 'Happy guests' },
  { value: '30+', label: 'Signature dishes' },
  { value: '4.9', label: 'Average rating' },
];

const About = () => {
  usePageTitle('About Us');

  return (
    <div>
      {/* HERO */}
      <section className="relative overflow-hidden bg-forest-950 py-24 sm:py-28">
        <img
          src="https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=2000&q=80"
          alt="Sahan Restaurant dining room"
          className="absolute inset-0 h-full w-full object-cover opacity-30"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-forest-950 via-forest-950/80 to-forest-950/30" />
        <div className="container-app relative">
          <span className="eyebrow text-gold-300">Our Story</span>
          <h1 className="mt-4 max-w-3xl font-display text-4xl font-bold leading-tight text-cream-50 sm:text-6xl">
            More than a restaurant — a place to belong.
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-cream-100/80">
            Sahan Restaurant was born from a love of good food and the belief that the best
            meals are shared. We bring people together around authentic Somali cuisine and
            timeless favourites, served with generosity and joy.
          </p>
          <div className="mt-9 flex flex-wrap gap-4">
            <Link to="/menu" className="btn-gold px-8 py-4">
              Explore Our Menu <FiArrowRight className="h-5 w-5" />
            </Link>
            <Link
              to="/contact"
              className="btn border border-cream-100/40 px-8 py-4 text-cream-50 hover:bg-cream-50 hover:text-forest-900"
            >
              Visit Us
            </Link>
          </div>
        </div>
      </section>

      {/* STORY */}
      <section className="container-app grid items-center gap-12 py-24 lg:grid-cols-2">
        <div className="grid grid-cols-2 gap-4">
          <img
            src="https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&w=800&q=80"
            alt="Chef preparing food"
            className="h-64 w-full rounded-3xl object-cover shadow-soft sm:h-80"
          />
          <img
            src="https://images.unsplash.com/photo-1600565193348-f74bd3c7ccdf?auto=format&fit=crop&w=800&q=80"
            alt="Fresh ingredients"
            className="mt-8 h-64 w-full rounded-3xl object-cover shadow-soft sm:h-80"
          />
          <img
            src="https://images.unsplash.com/photo-1552566626-52f8b828add9?auto=format&fit=crop&w=800&q=80"
            alt="Restaurant interior"
            className="col-span-2 h-56 w-full rounded-3xl object-cover shadow-soft sm:h-64"
          />
        </div>

        <div>
          <SectionHeading
            eyebrow="How it began"
            title="A family recipe, shared with the world."
            description="It started in a small family kitchen, where the aroma of cardamom, cumin and slow-cooked stews filled the home. Friends gathered, tables grew fuller, and a dream took shape."
          />
          <p className="mt-4 text-sm leading-relaxed text-charcoal-500">
            Today Sahan Restaurant carries that same spirit into every dish. Our chefs honour
            traditional techniques while adding a modern touch, creating food that feels both
            familiar and exciting. From the first sip of spiced tea to the last spoon of
            dessert, we want every guest to feel at home.
          </p>
          <ul className="mt-6 grid gap-3 sm:grid-cols-2">
            {[
              'Family recipes, made daily',
              'Locally sourced ingredients',
              'Warm, attentive service',
              'Modern, welcoming space',
            ].map((item) => (
              <li key={item} className="flex items-center gap-2 text-sm text-charcoal-600">
                <FiCheckCircle className="h-4 w-4 text-gold-500" />
                {item}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* MISSION / VISION */}
      <section className="bg-cream-100 py-24">
        <div className="container-app grid gap-6 md:grid-cols-2">
          <div className="rounded-3xl bg-forest-900 p-10 text-cream-50 shadow-card">
            <span className="grid h-14 w-14 place-items-center rounded-2xl bg-gold-500 text-forest-950">
              <FiTarget className="h-7 w-7" />
            </span>
            <h3 className="mt-6 font-display text-2xl font-semibold">Our Mission</h3>
            <p className="mt-3 text-sm leading-relaxed text-cream-100/80">
              To serve authentic, beautifully prepared food that brings people together and
              turns every meal into a memory — with service that makes everyone feel at home.
            </p>
          </div>
          <div className="rounded-3xl border border-forest-900/10 bg-white p-10 shadow-soft">
            <span className="grid h-14 w-14 place-items-center rounded-2xl bg-forest-800/10 text-forest-800">
              <FiEye className="h-7 w-7" />
            </span>
            <h3 className="mt-6 font-display text-2xl font-semibold text-forest-900">
              Our Vision
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-charcoal-500">
              To become the most loved destination for Somali cuisine — a place where tradition,
              quality and hospitality meet, and where every guest leaves planning their next
              visit.
            </p>
          </div>
        </div>
      </section>

      {/* VALUES */}
      <section className="container-app py-24">
        <SectionHeading
          eyebrow="What We Stand For"
          title="The Sahan promise"
          description="These values guide everything we do — from the kitchen to your table."
          align="center"
        />
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {VALUES.map((value) => {
            const Icon = value.icon;
            return (
              <div
                key={value.title}
                className="group rounded-3xl border border-forest-900/5 bg-white p-7 shadow-soft transition hover:-translate-y-1 hover:shadow-card"
              >
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-forest-800/10 text-forest-800 transition group-hover:bg-gold-500 group-hover:text-forest-950">
                  <Icon className="h-6 w-6" />
                </span>
                <h3 className="mt-5 font-display text-xl font-semibold text-forest-900">
                  {value.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-charcoal-500">{value.text}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* FOOD QUALITY */}
      <section className="bg-forest-950 py-24 text-cream-50">
        <div className="container-app grid items-center gap-12 lg:grid-cols-2">
          <div>
            <SectionHeading
              eyebrow="Food Quality"
              title="Fresh ingredients. Honest cooking."
              description="We believe great food starts with great ingredients. Our kitchen prepares sauces, marinades and desserts from scratch, and we choose produce and meat with care."
              light
            />
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {[
                'Fresh produce delivered daily',
                'Premium cuts of meat',
                'No artificial preservatives',
                'Made-to-order every time',
              ].map((item) => (
                <div
                  key={item}
                  className="flex items-center gap-3 rounded-2xl bg-white/5 px-4 py-3 text-sm"
                >
                  <FiCheckCircle className="h-5 w-5 shrink-0 text-gold-400" />
                  {item}
                </div>
              ))}
            </div>
          </div>
          <div className="relative">
            <img
              src="https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=1000&q=80"
              alt="Fresh healthy food"
              className="h-[24rem] w-full rounded-[2rem] object-cover shadow-card"
            />
            <div className="absolute -bottom-6 left-6 rounded-2xl bg-gold-500 px-6 py-4 text-forest-950 shadow-gold">
              <p className="font-display text-2xl font-bold">100%</p>
              <p className="text-xs font-semibold">Freshly prepared</p>
            </div>
          </div>
        </div>
      </section>

      {/* STATS */}
      <section className="container-app py-20">
        <div className="grid grid-cols-2 gap-6 rounded-3xl border border-forest-900/5 bg-white p-10 shadow-soft lg:grid-cols-4">
          {STATS.map((stat) => (
            <div key={stat.label} className="text-center">
              <p className="font-display text-4xl font-bold text-gold-600">{stat.value}</p>
              <p className="mt-1 text-sm font-medium text-charcoal-500">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default About;
