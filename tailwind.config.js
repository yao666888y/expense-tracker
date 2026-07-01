/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
    },
    extend: {
      // 液态玻璃背景色配置
      colors: {
        glass: {
          light: 'rgba(255, 255, 255, 0.15)',
          medium: 'rgba(255, 255, 255, 0.25)',
          heavy: 'rgba(255, 255, 255, 0.35)',
          dark: 'rgba(255, 255, 255, 0.08)',
        }
      },
      // 液态玻璃阴影
      boxShadow: {
        'glass': '0 8px 32px rgba(31, 38, 135, 0.15)',
        'glass-sm': '0 4px 16px rgba(31, 38, 135, 0.1)',
        'glass-lg': '0 12px 48px rgba(31, 38, 135, 0.2)',
        'glass-inner': 'inset 0 1px 1px rgba(255, 255, 255, 0.3)',
      },
      // 液态玻璃圆角
      borderRadius: {
        'glass': '1.25rem',
        'glass-lg': '1.75rem',
        'glass-xl': '2.25rem',
      },
      // 流动背景动画
      keyframes: {
        'gradient-flow': {
          '0%, 100%': { backgroundPosition: '0% 50%' },
          '50%': { backgroundPosition: '100% 50%' },
        },
        'float': {
          '0%, 100%': { transform: 'translateY(0px) rotate(0deg)' },
          '33%': { transform: 'translateY(-10px) rotate(1deg)' },
          '66%': { transform: 'translateY(5px) rotate(-1deg)' },
        }
      },
      animation: {
        'gradient-flow': 'gradient-flow 15s ease infinite',
        'float': 'float 8s ease-in-out infinite',
      },
      // 液态玻璃模糊度
      backdropBlur: {
        'glass': '12px',
        'glass-lg': '20px',
      }
    },
  },
  plugins: [],
};
