import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        ivory: "#F5F2E9",
        "ivory-dark": "#EAE4D3",
        forest: "#204537",
        "forest-light": "#2D5E4B",
        blush: "#E8B9B7",
        "blush-soft": "#F3D9D7",
        chocolate: "#704A35",
        "chocolate-dark": "#4E3222",
        gold: "#C8A45D",
        "gold-soft": "#E5D3A7",
      },
      fontFamily: {
        serif: ["var(--font-serif)", "Georgia", "serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        cozy: "0 12px 36px -12px rgba(32, 69, 55, 0.12), 0 4px 12px -4px rgba(112, 74, 53, 0.08)",
        "cozy-lg": "0 24px 60px -16px rgba(32, 69, 55, 0.16), 0 8px 20px -6px rgba(112, 74, 53, 0.10)",
      },
    },
  },
  plugins: [],
};

export default config;
