import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  FiMenu,
  FiX,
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
  const [mobileOpen, setMobileOpen] = useState(false);

  const isHome = location.pathname === '/';
  const transparent = isHome && !scrolled;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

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
      <div className="hidden bg-forest-950 text-cream-200/80 lg:block">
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

          <div className="hidden items-center gap-8 lg:flex">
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

            <Link to="/menu" className="btn-gold hidden btn-sm sm:inline-flex">
              Order Now
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen((open) => !open)}
              className={cn(
                'grid h-11 w-11 place-items-center rounded-full transition lg:hidden',
                transparent
                  ? 'bg-white/10 text-cream-50 hover:bg-white/20'
                  : 'bg-forest-800/5 text-forest-800 hover:bg-forest-800/10'
              )}
              aria-label="Toggle navigation menu"
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <FiX className="h-5 w-5" /> : <FiMenu className="h-5 w-5" />}
            </button>
          </div>
        </nav>
      </header>

      {/* Mobile drawer — kept outside <header> because the header's backdrop-filter
          would otherwise become the containing block and collapse this fixed panel. */}
      {mobileOpen && (
          <div className="fixed inset-x-0 top-[var(--nav-offset,80px)] bottom-0 z-40 animate-fade-in bg-cream-50 lg:hidden">
            <div className="container-app flex flex-col gap-1 py-6">
              {NAV_LINKS.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={link.end}
                  className={({ isActive }) =>
                    cn(
                      'rounded-2xl px-4 py-3.5 text-base font-semibold transition',
                      isActive
                        ? 'bg-forest-800 text-cream-50'
                        : 'text-forest-900 hover:bg-forest-800/5'
                    )
                  }
                >
                  {link.label}
                </NavLink>
              ))}
              <div className="mt-4 grid grid-cols-2 gap-3">
                <Link to="/cart" className="btn-outline">
                  Cart ({itemCount})
                </Link>
                {isAuthenticated ? (
                  <Link to="/account" className="btn-primary">
                    My Account
                  </Link>
                ) : (
                  <Link to="/login" className="btn-primary">
                    Login
                  </Link>
                )}
              </div>
              {isAdmin && (
                <Link to="/admin" className="mt-3 rounded-2xl bg-gold-500 px-4 py-3 text-center text-sm font-bold text-forest-950">
                  Admin Dashboard
                </Link>
              )}
              <div className="mt-6 space-y-2 rounded-2xl bg-white p-4 text-sm text-charcoal-600 shadow-soft">
                <p className="inline-flex items-center gap-2">
                  <FiPhone className="h-4 w-4 text-gold-600" /> {settings.phone}
                </p>
                <p className="inline-flex items-center gap-2">
                  <FiMapPin className="h-4 w-4 text-gold-600" /> {settings.address}
                </p>
                <p className="text-xs text-charcoal-400">{settings.openingHours}</p>
              </div>
            </div>
          </div>
      )}
    </>
  );
};

export default Navbar;
