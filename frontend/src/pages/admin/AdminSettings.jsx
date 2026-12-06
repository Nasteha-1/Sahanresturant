import { useEffect, useState } from 'react';
import { FiSave, FiAlertCircle, FiHome } from 'react-icons/fi';
import { settingsApi } from '../../services';
import { extractError } from '../../services/api';
import { useSettings } from '../../context/SettingsContext';
import { useToast } from '../../context/ToastContext';
import { usePageTitle } from '../../hooks/usePageTitle';
import Spinner, { PageLoader } from '../../components/Spinner';

const FIELDS = [
  { key: 'name', label: 'Restaurant name', placeholder: 'Sahan Restaurant' },
  { key: 'tagline', label: 'Tagline', placeholder: 'Taste the Difference.' },
  { key: 'phone', label: 'Phone number', placeholder: '+1 (555) 010-2030' },
  { key: 'email', label: 'Email address', placeholder: 'hello@sahanrestaurant.com', type: 'email' },
  { key: 'whatsapp', label: 'WhatsApp number', placeholder: '+15550102030' },
  { key: 'address', label: 'Restaurant address', placeholder: '123 Cedar Avenue, Downtown' },
  { key: 'openingHours', label: 'Opening hours', placeholder: 'Mon - Sun: 9:00 AM - 11:00 PM' },
  { key: 'logoUrl', label: 'Logo URL', placeholder: 'https://...' },
  { key: 'facebook', label: 'Facebook URL', placeholder: 'https://facebook.com/...' },
  { key: 'instagram', label: 'Instagram URL', placeholder: 'https://instagram.com/...' },
  { key: 'twitter', label: 'Twitter URL', placeholder: 'https://twitter.com/...' },
];

const AdminSettings = () => {
  usePageTitle('Restaurant Settings');
  const { settings, refresh } = useSettings();
  const { success } = useToast();
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  if (!form) return <PageLoader label="Loading settings..." />;

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      const payload = {};
      FIELDS.forEach((field) => {
        payload[field.key] = form[field.key] || '';
      });
      await settingsApi.update(payload);
      await refresh();
      success('Restaurant settings saved');
    } catch (err) {
      setError(extractError(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-2xl font-bold text-forest-900 sm:text-3xl">
          Restaurant Settings
        </h1>
        <p className="mt-1 text-sm text-charcoal-500">
          These details appear across the customer website.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="max-w-3xl rounded-2xl border border-forest-900/5 bg-white p-6 shadow-soft">
        {error && (
          <div className="mb-4 flex items-start gap-2 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
            <FiAlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            {error}
          </div>
        )}

        <div className="mb-5 flex items-center gap-3 rounded-xl bg-cream-100 p-4">
          <span className="grid h-11 w-11 place-items-center rounded-xl bg-forest-800 text-cream-50">
            <FiHome className="h-5 w-5" />
          </span>
          <p className="text-sm text-charcoal-600">
            Keep your contact details and opening hours accurate so customers can always reach you.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {FIELDS.map((field) => (
            <div key={field.key} className={field.key === 'address' || field.key === 'openingHours' ? 'sm:col-span-2' : ''}>
              <label className="label">{field.label}</label>
              <input
                type={field.type || 'text'}
                className="input"
                value={form[field.key] || ''}
                onChange={(event) => setForm({ ...form, [field.key]: event.target.value })}
                placeholder={field.placeholder}
              />
            </div>
          ))}
        </div>

        <div className="mt-6 flex justify-end border-t border-forest-900/10 pt-4">
          <button type="submit" disabled={saving} className="btn-primary">
            {saving ? <Spinner className="h-4 w-4" /> : <FiSave className="h-4 w-4" />}
            {saving ? 'Saving...' : 'Save Settings'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AdminSettings;
