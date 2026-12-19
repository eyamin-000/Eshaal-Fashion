import type { Config } from "tailwindcss";

export default {
  darkMode: "class",
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        canvas: "var(--bg)",
        surface: "var(--surface)",
        ink: "var(--text)",
        muted: "var(--muted)",
        line: "var(--border)",
        accent: "var(--accent)",
      },
      fontFamily: {
        serif: ["var(--display)", "serif"],
        sans: ["var(--body)", "sans-serif"],
      },
    },
  },
  plugins: [],
} satisfies Config;
