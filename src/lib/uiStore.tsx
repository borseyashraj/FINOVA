import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { translate, type Lang } from './i18n';

interface UiContextValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: (key: string) => string;
}

const UiContext = createContext<UiContextValue | null>(null);

/**
 * UI-level state: the selected language. The choice is mirrored into the
 * user's profile by Settings; this context keeps every screen in sync.
 */
export function UiProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => {
    try {
      const saved = localStorage.getItem('finova-lang') as Lang | null;
      return saved === 'English' || saved === 'हिंदी' || saved === 'मराठी' ? saved : 'English';
    } catch {
      return 'English';
    }
  });

  useEffect(() => {
    document.documentElement.lang = lang === 'English' ? 'en' : lang === 'हिंदी' ? 'hi' : 'mr';
  }, [lang]);

  const setLang = useCallback((next: Lang) => {
    setLangState(next);
    try {
      localStorage.setItem('finova-lang', next);
    } catch {
      // storage unavailable — language still applies for this session
    }
  }, []);

  const t = useCallback((key: string) => translate(lang, key), [lang]);

  const value = useMemo(() => ({ lang, setLang, t }), [lang, setLang, t]);
  return <UiContext.Provider value={value}>{children}</UiContext.Provider>;
}

export function useUi() {
  const ctx = useContext(UiContext);
  if (!ctx) throw new Error('useUi must be used within UiProvider');
  return ctx;
}

export function useT() {
  return useUi().t;
}
