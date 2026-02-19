import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        mint: {
          green: '#1a9e5e',
          'green-dark': '#158049',
          'green-light': '#e8f7f0',
        },
        gap: {
          red: '#dc2626',
          amber: '#d97706',
          green: '#16a34a',
        },
      },
    },
  },
  plugins: [],
}
export default config
