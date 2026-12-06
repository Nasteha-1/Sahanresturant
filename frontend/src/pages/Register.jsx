import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { FiUser, FiMail, FiPhone, FiLock, FiArrowRight, FiAlertCircle, FiCheckCircle } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { usePageTitle } from '../hooks/usePageTitle';
import { extractError } from '../services/api';
import Spinner from '../components/Spinner';
import Logo from '../components/Logo';

const Register = () => {
  usePageTitle('Create Account');
  const { register } = useAuth();
  const { success } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', confirm: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const from = location.state?.from;

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }
    if (form.password !== form.confirm) {
      setError('Passwords do not match.');
      return;
    }
    setLoading(true);
    try {
      const user = await register({
        name: form.name,
        email: form.email,
        phone: form.phone,
        password: form.password,
      });
      success(`Welcome to Sahan, ${user.name.split(' ')[0]}!`);
      navigate(from || '/', { replace: true });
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
            src="https://images.unsplash.com/photo-1552566626-52f8b828add9?auto=format&fit=crop&w=1000&q=80"
            alt=""
            aria-hidden="true"
            className="absolute inset-0 h-full w-full object-cover opacity-30"
          />
          <div className="relative flex h-full flex-col justify-between">
            <Logo light />
            <div>
              <h2 className="font-display text-3xl font-bold leading-tight">
                Join the Sahan family.
              </h2>
              <ul className="mt-4 space-y-2 text-sm text-cream-100/80">
                {['Faster checkout', 'Track all your orders', 'Exclusive offers'].map((item) => (
                  <li key={item} className="flex items-center gap-2">
                    <FiCheckCircle className="h-4 w-4 text-gold-400" /> {item}
                  </li>
                ))}
              </ul>
            </div>
            <p className="text-xs text-cream-200/60">Taste the Difference.</p>
          </div>
        </div>

        <div className="p-8 sm:p-10">
          <h1 className="font-display text-3xl font-bold text-forest-900">Create account</h1>
          <p className="mt-1 text-sm text-charcoal-500">It only takes a minute.</p>

          {error && (
            <div className="mt-4 flex items-start gap-2 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
              <FiAlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label htmlFor="name" className="label">Full name</label>
              <div className="relative">
                <FiUser className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal-400" />
                <input id="name" required className="input pl-11" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Your full name" autoComplete="name" />
              </div>
            </div>
            <div>
              <label htmlFor="email" className="label">Email address</label>
              <div className="relative">
                <FiMail className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal-400" />
                <input id="email" type="email" required className="input pl-11" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" autoComplete="email" />
              </div>
            </div>
            <div>
              <label htmlFor="phone" className="label">Phone <span className="font-normal text-charcoal-400">(optional)</span></label>
              <div className="relative">
                <FiPhone className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal-400" />
                <input id="phone" type="tel" className="input pl-11" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+1 555 010 2030" autoComplete="tel" />
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="password" className="label">Password</label>
                <div className="relative">
                  <FiLock className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal-400" />
                  <input id="password" type="password" required className="input pl-11" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="Min. 6 characters" autoComplete="new-password" />
                </div>
              </div>
              <div>
                <label htmlFor="confirm" className="label">Confirm</label>
                <div className="relative">
                  <FiLock className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal-400" />
                  <input id="confirm" type="password" required className="input pl-11" value={form.confirm} onChange={(e) => setForm({ ...form, confirm: e.target.value })} placeholder="Repeat password" autoComplete="new-password" />
                </div>
              </div>
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full py-3.5">
              {loading ? <Spinner className="h-4 w-4" /> : <FiArrowRight className="h-4 w-4" />}
              {loading ? 'Creating account...' : 'Create Account'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-charcoal-500">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-gold-600 hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;

