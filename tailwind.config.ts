import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/app/**/*.{ts,tsx}",
    "./src/components/**/*.{ts,tsx}",
    "./src/modules/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          espresso: "#3A2418",
          saddle: "#B7773F",
          camel: "#D4A87C",
          sand: "#EADFC9",
        },
        green: {
          forest: "#2F4A3B",
          olive: "#6E7F4E",
          sage: "#AEBE9E",
        },
        neutral: {
          cream: "#F8F3E9",
          white: "#FFFDFA",
          line: "#E4D9C7",
          ink: "#2B211A",
          muted: "#6B5E52",
        },
        success: "#4F7A4A",
        warning: "#C98A2B",
        danger: "#B4453A",
        info: "#4A6B7A",
      },
      fontFamily: {
        display: ["var(--font-poppins)", "system-ui", "sans-serif"],
        body: ["var(--font-inter)", "system-ui", "sans-serif"],
      },
      borderRadius: {
        card: "16px",
        pill: "999px",
      },
      boxShadow: {
        soft: "0 10px 30px -12px rgba(58, 36, 24, 0.18)",
        card: "0 2px 8px -2px rgba(58, 36, 24, 0.10)",
      },
      keyframes: {
        "fade-in": {
          from: { opacity: "0", transform: "translateY(6px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        "fade-in": "fade-in 0.3s ease-out both",
      },
    },
  },
  plugins: [],
};

export default config;
