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
        primary: "#1A365D",
        "primary-light": "#2B5590",
        "primary-dark": "#0F2240",
        accent: "#C8963E",
        "accent-light": "#D4AD5E",
        "accent-bg": "#F4F7FB",
        "bg-beige": "#F0F3F8",
        "bg-gray": "#E4EAF2",
        "text-primary": "#1A2435",
        "text-secondary": "#4A5568",
        "text-muted": "#7B8799",
        "border-light": "#D0D8E4",
      },
      fontFamily: {
        sans: [
          "Inter",
          "Microsoft YaHei",
          "PingFang SC",
          "Hiragino Sans GB",
          "system-ui",
          "sans-serif",
        ],
      },
    },
  },
  plugins: [],
};
export default config;
