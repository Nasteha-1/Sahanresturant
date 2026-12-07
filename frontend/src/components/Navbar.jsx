import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  FiShoppingBag,
  FiUser,
  FiLogIn,
  FiMapPin,
  FiPhone,
  FiInstagram,
} from 'react-icons/fi';
import { FaWhatsapp } from 'react-icons/fa';
import Logo from './Logo';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useSettings } from '../context/SettingsContext';
import { cn } from '../utils/format';

const NAV_LINKS = [
  { to: '/', label: 'Home', end: true },
  { to: '/about', label: 'About' },
  { to: '/menu', label: 'Menu' },
  { to: '/track-order', label: 'Track Order' },
  { to: '/contact', label: 'Contact' },
];

const Navbar = () => {
  const location = useLocation();
  const { user, isAuthenticated, isAdmin } = useAuth();
  const { itemCount } = useCart();
  const { settings } = useSettings();
  const [scrolled, setScrolled] = useState(false);

  const isHome = location.pathname === '/';
  const transparent = isHome && !scrolled;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const linkClass = (active) =>
    cn(
      'relative text-sm font-medium transition-colors',
      transparent
        ? active
          ? 'text-gold-300'
          : 'text-cream-100/90 hover:text-gold-300'
        : active
          ? 'text-gold-600'
          : 'text-forest-800 hover:text-gold-600'
    );

  return (
    <>
      {/* Top utility bar */}
      <div className="block bg-forest-950 text-cream-200/80">
        <div className="container-app flex h-9 items-center justify-between text-xs">
          <div className="flex items-center gap-6">
            <span className="inline-flex items-center gap-1.5">
              <FiPhone className="h-3 w-3 text-gold-400" /> {settings.phone}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <FiMapPin className="h-3 w-3 text-gold-400" /> {settings.address}
            </span>
          </div>
          <div className="flex items-center gap-5">
            <span className="text-gold-300">{settings.openingHours}</span>
            {settings.instagram && (
              <a href={settings.instagram} target="_blank" rel="noreferrer" aria-label="Instagram">
                <FiInstagram className="h-3.5 w-3.5 transition hover:text-gold-300" />
              </a>
            )}
            {settings.whatsapp && (
              <a
                href={`https://wa.me/${settings.whatsapp.replace(/[^\d]/g, '')}`}
                target="_blank"
                rel="noreferrer"
                aria-label="WhatsApp"
              >
                <FaWhatsapp className="h-3.5 w-3.5 transition hover:text-gold-300" />
              </a>
            )}
          </div>
        </div>
      </div>

      <header
        className={cn(
          'sticky top-0 z-50 transition-all duration-300',
          transparent
            ? 'bg-transparent'
            : 'border-b border-forest-900/10 bg-cream-50/95 shadow-sm backdrop-blur'
        )}
      >
        <nav className="container-app flex h-20 items-center justify-between gap-4">
          <Logo light={transparent} />

          <div className="flex flex-wrap items-center gap-4 sm:gap-8">
            {NAV_LINKS.map((link) => (
              <NavLink key={link.to} to={link.to} end={link.end} className={({ isActive }) => linkClass(isActive)}>
                {({ isActive }) => (
                  <span className="flex flex-col items-center">
                    {link.label}
                    <span
                      className={cn(
                        'mt-1 h-0.5 rounded-full transition-all',
                        isActive ? 'w-5 bg-gold-500' : 'w-0 bg-gold-500'
                      )}
                    />
                  </span>
                )}
              </NavLink>
            ))}
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              to="/cart"
              className={cn(
                'relative grid h-11 w-11 place-items-center rounded-full transition',
                transparent
                  ? 'bg-white/10 text-cream-50 hover:bg-white/20'
                  : 'bg-forest-800/5 text-forest-800 hover:bg-forest-800/10'
              )}
              aria-label="Shopping cart"
            >
              <FiShoppingBag className="h-5 w-5" />
              {itemCount > 0 && (
                <span className="absolute -right-1 -top-1 grid h-5 min-w-[1.25rem] place-items-center rounded-full bg-gold-500 px-1 text-[10px] font-bold text-forest-950">
                  {itemCount}
                </span>
              )}
            </Link>

            {isAuthenticated ? (
              <Link
                to="/account"
                className={cn(
                  'hidden items-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold transition sm:inline-flex',
                  transparent
                    ? 'bg-white/10 text-cream-50 hover:bg-white/20'
                    : 'bg-forest-800/5 text-forest-800 hover:bg-forest-800/10'
                )}
              >
                <FiUser className="h-4 w-4" />
                {user?.name?.split(' ')[0]}
              </Link>
            ) : (
              <Link
                to="/login"
                className={cn(
                  'hidden items-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold transition sm:inline-flex',
                  transparent
                    ? 'text-cream-50 hover:bg-white/10'
                    : 'text-forest-800 hover:bg-forest-800/5'
                )}
              >
                <FiLogIn className="h-4 w-4" />
                Login
              </Link>
            )}

            <Link to="/menu" className="btn-gold btn-sm inline-flex">
              Order Now
            </Link>
          </div>
        </nav>
      </header>

    </>
  );
};

export default Navbar;
