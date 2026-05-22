import { useEffect, useState } from 'react';
import { Skeleton } from '@/components/Skeleton';

// List of design tokens defined in globals.css
const tokenNames = [
  '--color-ally-bg',
  '--color-ally-card',
  '--color-ally-accent',
  '--color-ally-accent-dark',
  '--color-ally-accent-light',
  '--color-ally-text',
  '--color-ally-text-dim',
  '--color-ally-muted',
  '--color-ally-border',
  '--color-ally-border-bright',
  '--color-ally-hover',
  '--color-ally-surface0',
  '--color-ally-surface1',
  '--color-ally-surface2',
  '--color-placement-first',
  '--color-placement-first-rgb',
  '--color-placement-top4',
  '--color-placement-top4-rgb',
  '--color-placement-bot4',
  '--color-placement-bot4-rgb',
];

type TokenInfo = {
  name: string;
  value: string;
  missing: boolean;
};

/**
 * Dev-only page that lists all defined design tokens (desktop nav: Tokens tab in `import.meta.env.DEV`).
 * Shows a colour swatch (or placeholder) and the actual CSS value.
 * Missing tokens are highlighted with a red border and a "Missing" badge.
 */
export function TokenReference() {
  const [tokens, setTokens] = useState<TokenInfo[]>([]);

  useEffect(() => {
    const styles = getComputedStyle(document.documentElement);
    const list = tokenNames.map((name) => {
      const val = styles.getPropertyValue(name).trim();
      return { name, value: val, missing: !val };
    });
    setTokens(list);
  }, []);

  return (
    <div className="p-4">
      <h2 className="text-2xl font-bold mb-4">Design Tokens Overview</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
        {tokens.map((t) => (
          <div key={t.name} className="flex flex-col items-center gap-2">
            <div
              className="w-24 h-24 rounded border"
              style={{
                background: t.missing ? '#2a2a2a' : `var(${t.name})`,
                borderColor: t.missing ? '#ff4d4f' : 'transparent',
              }}
            />
            <div className="text-sm font-medium">{t.name}</div>
            {t.missing ? (
              <Skeleton variant="rect" style={{ width: 80, height: 12 }} />
            ) : (
              <div className="text-xs text-ally-muted break-all" title={t.value}>
                {t.value}
              </div>
            )}
            {t.missing && <div className="text-xs text-red-500">Missing</div>}
          </div>
        ))}
      </div>
    </div>
  );
}
