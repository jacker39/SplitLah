import type { Config } from "tailwindcss"

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        "sl-bg": "#0d0d1a",
        "sl-teal": "#4ECDC4",
        "sl-teal-dark": "#44A08D",
        "sl-red": "#FF6B6B",
        "sl-yellow": "#FFE66D",
        "sl-green": "#A8E6CF",
        "sl-pink": "#FF8B94",
        "sl-purple": "#B5B9FF",
        "sl-blue": "#1d7ed8",
      },
      fontFamily: {
        heading: ["Syne", "sans-serif"],
        body: ["DM Sans", "sans-serif"],
      },
      maxWidth: {
        app: "430px",
      },
    },
  },
  plugins: [],
}
export default config
