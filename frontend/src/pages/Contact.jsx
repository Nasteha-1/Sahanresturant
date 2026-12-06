import { useState } from 'react';
import {
  FiMapPin,
  FiPhone,
  FiMail,
  FiClock,
  FiSend,
  FiCheckCircle,
  FiAlertCircle,
  FiUser,
  FiMessageSquare,
} from 'react-icons/fi';
import { FaWhatsapp } from 'react-icons/fa';
import { contactApi } from '../services';
import { extractError } from '../services/api';
import { useSettings } from '../context/SettingsContext';
import { useToast } from '../context/ToastContext';
import { usePageTitle } from '../hooks/usePageTitle';
import { cn } from '../utils/format';
import Spinner from '../components/Spinner';

const Contact = () => {
  usePageTitle('Contact Us');
  const { settings } = useSettings();
  const { success } = useToast();
  const [form, setForm] = useState({ name: '', email: '', phone: '', subject: '', message: '' });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);

  const update = (field, value) => setForm((current) => ({ ...current, [field]: value }));

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    if (!form.name.trim() || !form.email.trim() || form.message.trim().length < 10) {
      setError('Please provide your name, a valid email and a message of at least 10 characters.');
      return;
    }
    setSubmitting(true);
    try {
      await contactApi.submit(form);
      setSent(true);
      setForm({ name: '', email: '', phone: '', subject: '', message: '' });
      success('Your message has been sent!');
    } catch (err) {
      setError(extractError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const whatsappHref = settings.whatsapp
    ? `https://wa.me/${settings.whatsapp.replace(/[^\d]/g, '')}`
    : '#';

  const mapSrc = `https://www.google.com/maps?q=${encodeURIComponent(
    settings.address || 'restaurant'
  )}&output=embed`;

  return (
    <div>
      <section className="relative overflow-hidden bg-forest-950 py-20">
        <img
          src="https://images.unsplash.com/photo-1424847651672-bf20a4b0982b?auto=format&fit=crop&w=2000&q=80"
          alt=""
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover opacity-25"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-forest-950 via-forest-950/85 to-forest-950/40" />
        <div className="container-app relative">
          <span className="eyebrow text-gold-300">Contact Us</span>
          <h1 className="mt-3 font-display text-4xl font-bold text-cream-50 sm:text-5xl">
            We would love to hear from you.
          </h1>
          <p className="mt-4 max-w-xl text-cream-100/80">
            Questions, feedback or catering enquiries â€” reach out and our team will get back to
            you as soon as possible.
          </p>
        </div>
      </section>

      <section className="container-app py-12">
        <div className="grid gap-8 lg:grid-cols-[1fr_1.1fr]">
          {/* Info */}
          <div className="space-y-4">
            {[
              {
                icon: FiPhone,
                label: 'Call us',
                value: settings.phone,
                href: `tel:${settings.phone}`,
                hint: 'Available during opening hours',
              },
              {
                icon: FiMail,
                label: 'Email us',
                value: settings.email,
                href: `mailto:${settings.email}`,
                hint: 'We reply within 24 hours',
              },
              {
                icon: FiMapPin,
                label: 'Visit us',
                value: settings.address,
                hint: 'Free parking available nearby',
              },
              {
                icon: FiClock,
                label: 'Opening hours',
                value: settings.openingHours,
                hint: 'Kitchen closes 30 minutes before closing',
              },
            ].map((item) => {
              const Icon = item.icon;
              const content = (
                <div className="flex items-start gap-4">
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-forest-800/10 text-forest-800">
                    <Icon className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-widest text-gold-600">
                      {item.label}
                    </p>
                    <p className="mt-1 font-medium text-forest-900">{item.value}</p>
                    <p className="mt-0.5 text-xs text-charcoal-400">{item.hint}</p>
                  </div>
                </div>
              );
              return item.href ? (
                <a key={item.label} href={item.href} className="card block p-5 transition hover:shadow-card">
                  {content}
                </a>
              ) : (
                <div key={item.label} className="card p-5">
                  {content}
                </div>
              );
            })}

            <a
              href={whatsappHref}
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-between gap-3 rounded-2xl bg-[#25D366] px-5 py-4 text-white shadow-soft transition hover:brightness-95"
            >
              <span className="flex items-center gap-3">
                <FaWhatsapp className="h-6 w-6" />
                <span>
                  <span className="block text-sm font-semibold">Chat on WhatsApp</span>
                  <span className="block text-xs text-white/80">Fastest way to reach us</span>
                </span>
              </span>
              <FiSend className="h-5 w-5" />
            </a>

            <div className="overflow-hidden rounded-3xl border border-forest-900/5 shadow-soft">
              <iframe
                title="Restaurant location"
                src={mapSrc}
                className="h-64 w-full"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>

          {/* Form */}
          <div className="card p-6 sm:p-8">
            {sent ? (
              <div className="flex flex-col items-center justify-center py-14 text-center">
                <span className="grid h-20 w-20 place-items-center rounded-full bg-emerald-100 text-emerald-600">
                  <FiCheckCircle className="h-10 w-10" />
                </span>
                <h2 className="mt-5 font-display text-2xl font-semibold text-forest-900">
                  Message sent!
                </h2>
                <p className="mt-2 max-w-sm text-sm text-charcoal-500">
                  Thank you for reaching out. Our team will get back to you shortly.
                </p>
                <button type="button" onClick={() => setSent(false)} className="btn-primary mt-6">
                  Send another message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <h2 className="font-display text-2xl font-semibold text-forest-900">
                    Send us a message
                  </h2>
                  <p className="mt-1 text-sm text-charcoal-500">
                    Fill in the form and we will be in touch.
                  </p>
                </div>

                {error && (
                  <div className="flex items-start gap-2 rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700">
                    <FiAlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
                    {error}
                  </div>
                )}

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="name" className="label">
                      Full name <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <FiUser className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal-400" />
                      <input
                        id="name"
                        className="input pl-11"
                        value={form.name}
                        onChange={(event) => update('name', event.target.value)}
                        placeholder="Your name"
                        required
                      />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="email" className="label">
                      Email <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <FiMail className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal-400" />
                      <input
                        id="email"
                        type="email"
                        className="input pl-11"
                        value={form.email}
                        onChange={(event) => update('email', event.target.value)}
                        placeholder="you@example.com"
                        required
                      />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="phone" className="label">
                      Phone <span className="font-normal text-charcoal-400">(optional)</span>
                    </label>
                    <div className="relative">
                      <FiPhone className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal-400" />
                      <input
                        id="phone"
                        type="tel"
                        className="input pl-11"
                        value={form.phone}
                        onChange={(event) => update('phone', event.target.value)}
                        placeholder="+1 555 010 2030"
                      />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="subject" className="label">
                      Subject <span className="font-normal text-charcoal-400">(optional)</span>
                    </label>
                    <input
                      id="subject"
                      className={cn('input')}
                      value={form.subject}
                      onChange={(event) => update('subject', event.target.value)}
                      placeholder="How can we help?"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="message" className="label">
                    Message <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <FiMessageSquare className="absolute left-4 top-3.5 h-4 w-4 text-charcoal-400" />
                    <textarea
                      id="message"
                      rows={5}
                      className="input pl-11"
                      value={form.message}
                      onChange={(event) => update('message', event.target.value)}
                      placeholder="Tell us how we can help..."
                      required
                    />
                  </div>
                </div>

                <button type="submit" disabled={submitting} className="btn-primary w-full py-3.5">
                  {submitting ? (
                    <>
                      <Spinner className="h-4 w-4" /> Sending...
                    </>
                  ) : (
                    <>
                      Send Message <FiSend className="h-4 w-4" />
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};

export default Contact;

