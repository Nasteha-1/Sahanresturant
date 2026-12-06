import { Link } from 'react-router-dom';
import {
  FiMapPin,
  FiPhone,
  FiMail,
  FiClock,
  FiInstagram,
  FiFacebook,
  FiTwitter,
  FiArrowRight,
} from 'react-icons/fi';
import { FaWhatsapp } from 'react-icons/fa';
import Logo from './Logo';
import { useSettings } from '../context/SettingsContext';

const Footer = () => {
  const { settings } = useSettings();
  const whatsappHref = settings.whatsapp
    ? `https://wa.me/${settings.whatsapp.replace(/[^\d]/g, '')}`
    : '#';

  return (
    <footer className="mt-24 bg-forest-950 text-cream-200/80">
      <div className="container-app grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-4">
        <div>
          <Logo light />
          <p className="mt-5 max-w-xs text-sm leading-relaxed text-cream-200/70">
            {settings.tagline} Serving authentic Somali cuisine alongside beloved classics,
            crafted with fresh ingredients and a whole lot of love.
          </p>
          <div className="mt-6 flex items-center gap-3">
            {settings.instagram && (
              <a
                href={settings.instagram}
                target="_blank"
                rel="noreferrer"
                className="grid h-10 w-10 place-items-center rounded-full bg-white/5 text-cream-200 transition hover:bg-gold-500 hover:text-forest-950"
                aria-label="Instagram"
              >
                <FiInstagram className="h-4 w-4" />
              </a>
            )}
            {settings.facebook && (
              <a
                href={settings.facebook}
                target="_blank"
                rel="noreferrer"
                className="grid h-10 w-10 place-items-center rounded-full bg-white/5 text-cream-200 transition hover:bg-gold-500 hover:text-forest-950"
                aria-label="Facebook"
              >
                <FiFacebook className="h-4 w-4" />
              </a>
            )}
            {settings.twitter && (
              <a
                href={settings.twitter}
                target="_blank"
                rel="noreferrer"
                className="grid h-10 w-10 place-items-center rounded-full bg-white/5 text-cream-200 transition hover:bg-gold-500 hover:text-forest-950"
                aria-label="Twitter"
              >
                <FiTwitter className="h-4 w-4" />
              </a>
            )}
            {settings.whatsapp && (
              <a
                href={whatsappHref}
                target="_blank"
                rel="noreferrer"
                className="grid h-10 w-10 place-items-center rounded-full bg-white/5 text-cream-200 transition hover:bg-gold-500 hover:text-forest-950"
                aria-label="WhatsApp"
              >
                <FaWhatsapp className="h-4 w-4" />
              </a>
            )}
          </div>
        </div>

        <div>
          <h3 className="font-display text-lg font-semibold text-cream-50">Explore</h3>
          <ul className="mt-5 space-y-3 text-sm">
            {[
              { to: '/', label: 'Home' },
              { to: '/about', label: 'About Us' },
              { to: '/menu', label: 'Our Menu' },
              { to: '/track-order', label: 'Track Order' },
              { to: '/contact', label: 'Contact Us' },
            ].map((link) => (
              <li key={link.to}>
                <Link
                  to={link.to}
                  className="inline-flex items-center gap-2 transition hover:text-gold-300"
                >
                  <FiArrowRight className="h-3 w-3 text-gold-500" />
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="font-display text-lg font-semibold text-cream-50">Get in Touch</h3>
          <ul className="mt-5 space-y-4 text-sm">
            <li className="flex gap-3">
              <FiMapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold-400" />
              <span>{settings.address}</span>
            </li>
            <li className="flex gap-3">
              <FiPhone className="mt-0.5 h-4 w-4 shrink-0 text-gold-400" />
              <a href={`tel:${settings.phone}`} className="transition hover:text-gold-300">
                {settings.phone}
              </a>
            </li>
            <li className="flex gap-3">
              <FiMail className="mt-0.5 h-4 w-4 shrink-0 text-gold-400" />
              <a href={`mailto:${settings.email}`} className="transition hover:text-gold-300">
                {settings.email}
              </a>
            </li>
            <li className="flex gap-3">
              <FiClock className="mt-0.5 h-4 w-4 shrink-0 text-gold-400" />
              <span>{settings.openingHours}</span>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="font-display text-lg font-semibold text-cream-50">Opening Hours</h3>
          <div className="mt-5 rounded-2xl bg-white/5 p-5 text-sm">
            <div className="flex justify-between gap-4">
              <span>Every day</span>
              <span className="font-semibold text-cream-50">{settings.openingHours}</span>
            </div>
          </div>
          <Link to="/menu" className="btn-gold mt-5 w-full">
            Order Online
          </Link>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container-app flex flex-col items-center justify-between gap-3 py-6 text-xs text-cream-200/60 sm:flex-row">
          <p>© {new Date().getFullYear()} Sahan Restaurant. All rights reserved.</p>
          <p className="flex items-center gap-1.5">
            Made with <span className="text-gold-400">♥</span> for lovers of great food.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
