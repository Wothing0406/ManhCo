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
        paper: "#F5F1E8",
        linen: "#ECE5D5",
        "ink-wood": "#2B2721",
        "ink-earth": "#5C5247",
        "palm-green": "#7C8456",
        "palm-deep": "#4F633B",
        "palm-gold": "#D6C38B",
        bronze: "#A67C2E",
        "seal-red": "#9B3528",
        "indigo-craft": "#3B4D4B",
      },
      fontFamily: {
        display: ["var(--font-lora)", "var(--font-noto-serif)", "var(--font-be-vietnam)", "serif"],
        serif: ["var(--font-noto-serif)", "var(--font-lora)", "serif"],
        sans: ["var(--font-be-vietnam)", "system-ui", "sans-serif"],
        script: ["var(--font-dancing)", "cursive"],
        charm: ["var(--font-charm)", "cursive"],
      },
      boxShadow: {
        heritage: "0 12px 32px -8px rgba(43, 39, 33, 0.12)",
        card3d: "0 24px 48px -12px rgba(43, 39, 33, 0.20)",
      },
    },
  },
  plugins: [],
};

export default config;
