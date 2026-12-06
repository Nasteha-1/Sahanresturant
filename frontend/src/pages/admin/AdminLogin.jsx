import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiMail, FiLock, FiAlertCircle, FiArrowLeft, FiShield } from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { usePageTitle } from '../../hooks/usePageTitle';
import { extractError } from '../../services/api';
import Logo from '../../components/Logo';
import Spinner from '../../components/Spinner';

const AdminLogin = () => {
  usePageTitle('Admin Login');
  const { login, logout } = useAuth();
  const { success } = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError('');
    try {
      const user = await login(form);
      if (user.role !== 'ADMIN') {
        logout();
        setError('This account does not have administrator access.');
        return;
      }
      success(`Welcome back, ${user.name.split(' ')[0]}!`);
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(extractError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-forest-950 px-4 py-12">
      <img
        src="https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=2000&q=80"
        alt=""
        aria-hidden="true"
        className="absolute inset-0 h-full w-full object-cover opacity-20"
      />
      <div className="absolute inset-0 bg-gradient-to-br from-forest-950 via-forest-950/95 to-forest-900" />

      <div className="relative w-full max-w-md">
        <Link
          to="/"
          className="mb-8 inline-flex items-center gap-2 text-sm text-cream-200/70 transition hover:text-cream-50"
        >
          <FiArrowLeft className="h-4 w-4" /> Back to website
        </Link>

        <div className="rounded-3xl border border-white/10 bg-white/5 p-8 shadow-card backdrop-blur">
          <div className="flex flex-col items-center text-center">
            <Logo light to="/admin/login" compact />
            <span className="mt-5 inline-flex items-center gap-2 rounded-full bg-gold-500/15 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-gold-300">
              <FiShield className="h-3.5 w-3.5" /> Admin Portal
            </span>
            <h1 className="mt-4 font-display text-2xl font-bold text-cream-50">
              Sign in to dashboard
            </h1>
            <p className="mt-1 text-sm text-cream-200/60">
              Authorised staff only.
            </p>
          </div>

          {error && (
            <div className="mt-5 flex items-start gap-2 rounded-xl bg-red-500/15 px-4 py-3 text-sm text-red-200">
              <FiAlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label htmlFor="email" className="mb-1.5 block text-sm font-semibold text-cream-100">
                Email
              </label>
              <div className="relative">
                <FiMail className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-cream-200/50" />
                <input
                  id="email"
                  type="email"
                  required
                  autoComplete="email"
                  value={form.email}
                  onChange={(event) => setForm({ ...form, email: event.target.value })}
                  placeholder="admin@sahanrestaurant.com"
                  className="w-full rounded-2xl border border-white/15 bg-white/5 px-4 py-3 pl-11 text-sm text-cream-50 placeholder:text-cream-200/40 focus:border-gold-400 focus:ring-2 focus:ring-gold-400/30"
                />
              </div>
            </div>
            <div>
              <label htmlFor="password" className="mb-1.5 block text-sm font-semibold text-cream-100">
                Password
              </label>
              <div className="relative">
                <FiLock className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-cream-200/50" />
                <input
                  id="password"
                  type="password"
                  required
                  autoComplete="current-password"
                  value={form.password}
                  onChange={(event) => setForm({ ...form, password: event.target.value })}
                  placeholder="Enter your password"
                  className="w-full rounded-2xl border border-white/15 bg-white/5 px-4 py-3 pl-11 text-sm text-cream-50 placeholder:text-cream-200/40 focus:border-gold-400 focus:ring-2 focus:ring-gold-400/30"
                />
              </div>
            </div>
            <button type="submit" disabled={loading} className="btn-gold w-full py-3.5">
              {loading ? <Spinner className="h-4 w-4" /> : <FiShield className="h-4 w-4" />}
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <p className="mt-5 text-center text-xs text-cream-200/50">
            Default (after seeding): admin@sahanrestaurant.com / Admin@12345
          </p>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;
