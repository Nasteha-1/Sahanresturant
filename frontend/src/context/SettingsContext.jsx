import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { settingsApi } from '../services';

const DEFAULT_SETTINGS = {
  name: 'Sahan Restaurant',
  tagline: 'Taste the Difference.',
  phone: '615048051',
  email: 'hello@sahanrestaurant.com',
  whatsapp: '615048051',
  address: 'Barmuudo, Bakaaro, Mogadishu, Somalia.',
  openingHours: 'Open 24 Hours',
  logoUrl: null,
};

const SettingsContext = createContext(null);

export const SettingsProvider = ({ children }) => {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const { data } = await settingsApi.get();
      setSettings({ ...DEFAULT_SETTINGS, ...data.data });
    } catch {
      setSettings(DEFAULT_SETTINGS);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const value = useMemo(
    () => ({ settings, loading, refresh, setSettings }),
    [settings, loading, refresh]
  );

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
};

export const useSettings = () => {
  const context = useContext(SettingsContext);
  if (!context) throw new Error('useSettings must be used within a SettingsProvider');
  return context;
};

export default SettingsContext;


