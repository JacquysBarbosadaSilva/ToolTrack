
export default {
  content: [
    "./index.html",
    "./src/**/*.{vue,js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {

        sidebar: {
          DEFAULT: '#111B2E',
          hover: 'rgba(255, 255, 255, 0.05)',
          active: 'rgba(255, 255, 255, 0.08)',
          border: '#1E293B',
        },

        canvas: {
          bg: '#0F1620',
          card: '#18212E',
        },

        brand: {
          primary: '#0B4FB3',
          'primary-hover': '#093F8F',
          'primary-active': '#073275',
        },

        kpi: {
          blue: '#0B4FB3',
          red: '#DC2626',
          green: '#16A34A',
          dark: '#334155',
        },

        chart: {
          1: '#1E2A4A',
          2: '#2F4A85',
          3: '#4A6DB5',
          4: '#8A9BCB',
          5: '#B8C4E3',
        },

        status: {
          normal: {
            bg: 'rgba(22, 163, 74, 0.15)',
            border: 'rgba(22, 163, 74, 0.35)',
            text: '#4ADE80',
          },
          low: {
            bg: 'rgba(202, 138, 4, 0.15)',
            border: 'rgba(202, 138, 4, 0.35)',
            text: '#FDE047',
          },
          critical: {
            bg: 'rgba(220, 38, 38, 0.15)',
            border: 'rgba(220, 38, 38, 0.35)',
            text: '#F87171',
          },
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
        mono: ['IBM Plex Mono', 'monospace'],
      },
      borderRadius: {
        none: '0',
        sm: '0.125rem',
        DEFAULT: '0.125rem',
        md: '0.125rem',
        lg: '0.125rem',
        xl: '0.125rem',
        '2xl': '0.125rem',
        '3xl': '0.125rem',
        card: '0.125rem',
        btn: '0.125rem',
        full: '9999px',
      },
      boxShadow: {
        card: 'none',
        xs: 'none',
      },
    },
  },
  plugins: [],
}
