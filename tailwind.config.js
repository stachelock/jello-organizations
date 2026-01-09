import { fontFamily as _fontFamily } from "tailwindcss/defaultTheme";
import formsPlugin from '@tailwindcss/forms';
import typographyPlugin from '@tailwindcss/typography';
import aspectRatioPlugin from '@tailwindcss/aspect-ratio';

export default {
  content: ['./index.html', './src/**/*.{vue,js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    fontFamily: {
      sans: ["Inter", ..._fontFamily.sans],
    },
    extend: {
      ringColor: {
        DEFAULT: '#3e4b9a',
      },
      ringOpacity: {
        DEFAULT: '1',
      },
      outline: {
        DEFAULT: ['2px solid #3e4b9a', '2px'],
      },
      ringOffsetColor: {
        DEFAULT: '#ffffff',
      },
      ringWidth: {
        DEFAULT: '2px',
      },
      boxShadow: {
        focus: '0 0 0 2px #3e4b9a',
        'focus-gray': '0 0 0 2px #d1d5db',
      },
      fontSize: {
        "2xs": "0.6rem",
        "3xs": "0.5rem",
      },
      colors: {
        "jello-900": "#0f1326",
        "jello-800": "#1f264d",
        "jello-700": "#2e3873",
        "jello-600": "#3e4b9a",
        "jello-500": "#4d5ec0",
        "jello-400": "#717ecd",
        "jello-300": "#949ed9",
        "jello-200": "#b8bfe6",
        "jello-100": "#dbdff2",
        "jello-050": "#edeff9",
        // Organizations-specific accent colors
        "org-university": "#1e40af", // Blue for universities
        "org-civic": "#059669", // Green for civic organizations
        "org-msa": "#7c3aed", // Purple for metro areas
      },
      keyframes: {
        slideUp: {
          '0%': { transform: 'translateY(0%)', opacity: '1' },
          '100%': { transform: 'translateY(-100%)', opacity: '1' },
        },
        slideDown: {
          '0%': { transform: 'translateY(-100%)', opacity: '0' },
          '100%': { transform: 'translateY(0%)', opacity: '1' },
        },
        slideIn: {
          '0%': { transform: 'translateX(100%)' },
          '100%': { transform: 'translateX(0)' },
        },
        slideOut: {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(100%)' },
        },
      },
      animation: {
        'slide-up': 'slideUp 0.5s ease-in-out forwards',
        'slide-down': 'slideDown 0.5s ease-in-out forwards',
        'slide-in': 'slideIn 0.3s ease-out forwards',
        'slide-out': 'slideOut 0.3s ease-in forwards',
      },
    },
  },
  variants: {
    extend: {},
  },
  plugins: [
    formsPlugin,
    typographyPlugin,
    aspectRatioPlugin,
    function ({ addBase, addUtilities }) {
      addBase({
        'input:focus, select:focus, textarea:focus': {
          'outline': 'none',
          'box-shadow': '0 0 0 2px #3e4b9a',
          'border-color': '#3e4b9a',
        },
        'button:focus, [type="button"]:focus, [type="reset"]:focus, [type="submit"]:focus': {
          'outline': 'none',
          'box-shadow': 'none',
        },
      });

      addUtilities({
        '.focus-jello': {
          '&:focus': {
            'outline': 'none',
            'box-shadow': '0 0 0 2px #3e4b9a',
          }
        },
        '.focus-none': {
          '&:focus': {
            'outline': 'none',
            'box-shadow': 'none',
          }
        }
      });
    }
  ],
}

