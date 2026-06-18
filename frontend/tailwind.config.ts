import type { Config } from 'tailwindcss'

const config: Config = {
  darkMode: 'class',
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: 'hsl(var(--bg))',
        fg: 'hsl(var(--fg))',
        panel: 'hsl(var(--panel))',
        panelFg: 'hsl(var(--panel-fg))',
        border: 'hsl(var(--border))',
        accent: 'hsl(var(--accent))',
        accentFg: 'hsl(var(--accent-fg))',
        muted: 'hsl(var(--muted))',
        mutedFg: 'hsl(var(--muted-fg))',
        ring: 'hsl(var(--ring))'
      },
      boxShadow: {
        glow: '0 24px 80px rgba(15, 23, 42, 0.18)'
      },
      backgroundImage: {
        'hero-grid': 'radial-gradient(circle at 20% 20%, rgba(44, 96, 255, 0.16), transparent 28%), radial-gradient(circle at 80% 0%, rgba(244, 114, 182, 0.15), transparent 24%), linear-gradient(180deg, rgba(255,255,255,0.08), rgba(255,255,255,0))'
      }
    }
  },
  plugins: []
}

export default config