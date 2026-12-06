import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate, Link } from 'react-router-dom';
import {
  FiGrid,
  FiCoffee,
  FiTag,
  FiShoppingBag,
  FiUsers,
  FiSettings,
  FiMessageSquare,
  FiMenu,
  FiX,
  FiLogOut,
  FiHome,
} from 'react-icons/fi';
import Logo from '../components/Logo';
import { useAuth } from '../context/AuthContext';
import { cn } from '../utils/format';

const NAV_ITEMS = [
  { to: '/admin', label: 'Dashboard', icon: FiGrid, end: true },
  { to: '/admin/foods', label: 'Food Items', icon: FiCoffee },
  { to: '/admin/categories', label: 'Categories', icon: FiTag },
  { to: '/admin/orders', label: 'Orders', icon: FiShoppingBag },
  { to: '/admin/customers', label: 'Customers', icon: FiUsers },
  { to: '/admin/messages', label: 'Messages', icon: FiMessageSquare },
  { to: '/admin/settings', label: 'Settings', icon: FiSettings },
];

const AdminLayout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const SidebarContent = (
    <div className="flex h-full flex-col">
      <div className="flex h-20 items-center px-6">
        <Logo to="/admin" light />
      </div>
      <div className="mx-4 mb-4 rounded-2xl bg-white/5 px-4 py-3">
        <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-gold-400">
          Admin Panel
        </p>
        <p className="mt-1 truncate text-sm font-semibold text-cream-50">{user?.name}</p>
        <p className="truncate text-xs text-cream-200/60">{user?.email}</p>
      </div>
      <nav className="flex-1 space-y-1 overflow-y-auto px-3">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition',
                  isActive
                    ? 'bg-gold-500 text-forest-950 shadow-gold'
                    : 'text-cream-200/80 hover:bg-white/10 hover:text-cream-50'
                )
              }
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </NavLink>
          );
        })}
      </nav>
      <div className="space-y-1 border-t border-white/10 p-3">
        <Link
          to="/"
          className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-cream-200/80 transition hover:bg-white/10 hover:text-cream-50"
        >
          <FiHome className="h-4 w-4" /> View Website
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-red-300 transition hover:bg-red-500/20 hover:text-red-200"
        >
          <FiLogOut className="h-4 w-4" /> Logout
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-cream-100">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-72 bg-forest-950 lg:block">
        {SidebarContent}
      </aside>

      {/* Mobile drawer */}
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-charcoal-950/60 backdrop-blur-sm"
            onClick={() => setOpen(false)}
          />
          <aside className="absolute inset-y-0 left-0 w-72 animate-fade-in bg-forest-950">
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="absolute right-4 top-4 z-10 rounded-full p-2 text-cream-200 hover:bg-white/10"
              aria-label="Close menu"
            >
              <FiX className="h-5 w-5" />
            </button>
            {SidebarContent}
          </aside>
        </div>
      )}

      <div className="lg:pl-72">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-forest-900/10 bg-cream-50/95 px-4 backdrop-blur sm:px-6">
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="grid h-10 w-10 place-items-center rounded-xl bg-forest-800/5 text-forest-800 lg:hidden"
            aria-label="Open menu"
          >
            <FiMenu className="h-5 w-5" />
          </button>
          <div className="hidden sm:block">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-600">
              Sahan Restaurant
            </p>
            <p className="text-sm text-charcoal-500">Restaurant management dashboard</p>
          </div>
          <div className="flex items-center gap-2">
            <span className="hidden rounded-full bg-forest-800/5 px-4 py-2 text-xs font-semibold text-forest-800 sm:inline-flex">
              {user?.name?.split(' ')[0]}
            </span>
            <Link to="/" className="btn-outline btn-sm">
              <FiHome className="h-3.5 w-3.5" /> Website
            </Link>
          </div>
        </header>

        <main className="px-4 py-6 sm:px-6 lg:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
