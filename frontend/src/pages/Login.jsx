import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { FiMail, FiLock, FiArrowRight, FiAlertCircle } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { usePageTitle } from '../hooks/usePageTitle';
import { extractError } from '../services/api';
import Spinner from '../components/Spinner';
import Logo from '../components/Logo';

const Login = () => {
  usePageTitle('Login');
  const { login } = useAuth();
  const { success } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const from = location.state?.from;
  const wantsAdmin = location.state?.admin;

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError('');
    try {
      const user = await login(form);
      success(`Welcome back, ${user.name.split(' ')[0]}!`);
      if (user.role === 'ADMIN' && (wantsAdmin || (from && from.startsWith('/admin')))) {
        navigate('/admin', { replace: true });
      } else if (user.role === 'ADMIN') {
        navigate('/admin', { replace: true });
      } else {
        navigate(from && !from.startsWith('/admin') ? from : '/', { replace: true });
      }
    } catch (err) {
      setError(extractError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container-app flex min-h-[80vh] items-center justify-center py-12">
      <div className="grid w-full max-w-4xl overflow-hidden rounded-[2rem] border border-forest-900/5 bg-white shadow-card lg:grid-cols-2">
        <div className="relative hidden bg-forest-900 p-10 text-cream-50 lg:block">
          <img
            src="https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=1000&q=80"
            alt=""
            aria-hidden="true"
            className="absolute inset-0 h-full w-full object-cover opacity-30"
          />
          <div className="relative flex h-full flex-col justify-between">
            <Logo light />
            <div>
              <h2 className="font-display text-3xl font-bold leading-tight">
                Welcome back to Sahan.
              </h2>
              <p className="mt-3 text-sm text-cream-100/80">
                Sign in to track your orders, check out faster and enjoy a personalised
                experience.
              </p>
            </div>
            <p className="text-xs text-cream-200/60">Taste the Difference.</p>
          </div>
        </div>

        <div className="p-8 sm:p-10">
          <h1 className="font-display text-3xl font-bold text-forest-900">Sign in</h1>
          <p className="mt-1 text-sm text-charcoal-500">Enter your details to continue.</p>

          {wantsAdmin && (
            <p className="mt-4 rounded-xl bg-amber-50 px-4 py-2.5 text-xs text-amber-700">
              Administrator access required. Sign in with an admin account.
            </p>
          )}

          {error && (
            <div className="mt-4 flex items-start gap-2 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
              <FiAlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label htmlFor="email" className="label">
                Email address
              </label>
              <div className="relative">
                <FiMail className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal-400" />
                <input
                  id="email"
                  type="email"
                  required
                  autoComplete="email"
                  className="input pl-11"
                  value={form.email}
                  onChange={(event) => setForm({ ...form, email: event.target.value })}
                  placeholder="you@example.com"
                />
              </div>
            </div>
            <div>
              <label htmlFor="password" className="label">
                Password
              </label>
              <div className="relative">
                <FiLock className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal-400" />
                <input
                  id="password"
                  type="password"
                  required
                  autoComplete="current-password"
                  className="input pl-11"
                  value={form.password}
                  onChange={(event) => setForm({ ...form, password: event.target.value })}
                  placeholder="Your password"
                />
              </div>
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full py-3.5">
              {loading ? <Spinner className="h-4 w-4" /> : <FiArrowRight className="h-4 w-4" />}
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-charcoal-500">
            New to Sahan?{' '}
            <Link to="/register" className="font-semibold text-gold-600 hover:underline">
              Create an account
            </Link>
          </p>
          <p className="mt-3 text-center text-xs text-charcoal-400">
            Demo customer: amina@example.com / Customer@123
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
