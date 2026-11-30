import { create } from 'zustand';
import { translate, type Lang } from './i18n';

interface UiState {
  lang: Lang;
  setLang: (lang: Lang) => void;
}

/**
 * Tiny UI store: language lives here (outside AppContext) so every
 * component can read it synchronously; the persisted preference is
 * mirrored into the user's profile by Settings.
 */
export const useUiStore = create<UiState>((set) => ({
  lang: (localStorage.getItem('finova-lang') as Lang) || 'English',
  setLang: (lang) => {
    localStorage.setItem('finova-lang', lang);
    set({ lang });
  },
}));

export function useT() {
  const lang = useUiStore((s) => s.lang);
  return useCallback((key: string) => translate(lang, key), [lang]);
}
