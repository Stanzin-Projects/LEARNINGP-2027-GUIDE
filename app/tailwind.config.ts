import type { Config } from 'tailwindcss'

const config: Config = {
  darkMode: ['class', '[data-theme="dark"]'],
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        canvas: 'var(--bg)',
        panel: 'var(--panel)',
        raise: 'var(--raise)',
        line: 'var(--line)',
        ink: 'var(--fg)',
        dim: 'var(--muted)',
        accent: 'var(--accent)',
        warm: 'var(--warm)'
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace']
      },
      boxShadow: {
        card: '0 1px 0 var(--line), 0 10px 30px -22px rgba(0,0,0,0.35)'
      }
    }
  },
  plugins: []
}

export default config
