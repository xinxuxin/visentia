import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          950: "#061626",
          900: "#09243a",
          800: "#123b59"
        },
        clinical: {
          cyan: "#14b8c8",
          teal: "#0f9f8f",
          violet: "#7c6ee6",
          amber: "#d97706"
        }
      },
      boxShadow: {
        soft: "0 18px 50px rgba(15, 23, 42, 0.08)",
        panel: "0 10px 30px rgba(8, 47, 73, 0.08)"
      }
    }
  },
  plugins: []
};

export default config;
