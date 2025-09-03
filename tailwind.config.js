/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'brave-pink': '#E44C99',
        'hero-green': '#01A923',
        'neo-black': '#000000',
        'neo-white': '#FFFFFF',
        'neo-cyan': '#00F0FF',
        'neo-magenta': '#FF005C',
      },
      fontFamily: {
        'mono': ['IBM Plex Mono', 'Courier New', 'monospace'],
      },
      boxShadow: {
        'brutal': '6px 6px 0 #000000',
        'brutal-sm': '3px 3px 0 #000000',
        'brutal-lg': '8px 8px 0 #000000',
      },
    },
  },
  plugins: [],
}
