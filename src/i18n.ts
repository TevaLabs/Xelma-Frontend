import i18next from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from './locales/en';
import es from './locales/es';
import { SETTINGS_STORAGE_KEY, useSettingsStore } from './store/useSettingsStore';
import fr from './locales/fr';

export const defaultLanguage = 'en';

export const availableLanguages = [
  { code: 'en', label: 'English' },
  { code: 'es', label: 'Español' },
  { code: 'fr', label: 'Français' },
];

const resources = {
  en: {
    translation: en,
  },
  es: {
    translation: es,
  },
  fr: {
    translation: fr,
  },
};

function getInitialLanguage(): string {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return defaultLanguage;
    const parsed = JSON.parse(raw) as { state?: { language?: unknown } };
    const stored = parsed?.state?.language;
    if (typeof stored === 'string' && availableLanguages.some((l) => l.code === stored)) {
      return stored;
    }
  } catch {
    // ignore and fall back
  }
  return defaultLanguage;
}

void i18next.use(initReactI18next).init({
  resources,
  lng: getInitialLanguage(),
  fallbackLng: defaultLanguage,
  supportedLngs: availableLanguages.map((language) => language.code),
  interpolation: {
    escapeValue: false,
  },
  react: {
    useSuspense: false,
  },
  returnNull: false,
});

i18next.on('languageChanged', (lng) => {
  const normalized = (lng || defaultLanguage).split('-')[0];
  const next = availableLanguages.some((l) => l.code === normalized) ? normalized : defaultLanguage;
  if (useSettingsStore.getState().language !== next) {
    useSettingsStore.getState().setLanguage(next);
  }
});

export default i18next;
