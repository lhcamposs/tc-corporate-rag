import { useEffect, useState } from 'react';
import { MonitorIcon, MoonIcon, SunIcon } from './Icons';

type Theme = 'system' | 'light' | 'dark';

const STORAGE_KEY = 'theme';

const options = [
  { value: 'light', label: 'Claro', Icon: SunIcon },
  { value: 'system', label: 'Sistema', Icon: MonitorIcon },
  { value: 'dark', label: 'Escuro', Icon: MoonIcon },
] as const;

function readStoredTheme(): Theme {
  const stored = localStorage.getItem(STORAGE_KEY);
  return stored === 'light' || stored === 'dark' ? stored : 'system';
}

export default function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>(readStoredTheme);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'system') {
      delete root.dataset.theme;
      localStorage.removeItem(STORAGE_KEY);
    } else {
      root.dataset.theme = theme;
      localStorage.setItem(STORAGE_KEY, theme);
    }
  }, [theme]);

  return (
    <div className="theme-toggle" role="radiogroup" aria-label="Tema">
      {options.map(({ value, label, Icon }) => (
        <button
          key={value}
          type="button"
          role="radio"
          aria-checked={theme === value}
          title={label}
          className={theme === value ? 'active' : ''}
          onClick={() => setTheme(value)}
        >
          <Icon width={16} height={16} />
        </button>
      ))}
    </div>
  );
}
