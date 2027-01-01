/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Geist Sans"', '-apple-system', 'sans-serif'],
        mono: ['"Geist Mono"', 'ui-monospace', 'monospace'],
      },
      colors: {
        // CSS variable–driven (respond to data-theme automatically)
        "v-bg":       "var(--bg)",
        "v-bg-2":     "var(--bg-2)",
        "v-bg-3":     "var(--bg-3)",
        "v-bg-4":     "var(--bg-4)",
        "v-border":   "var(--border)",
        "v-border-2": "var(--border-2)",
        "v-border-3": "var(--border-3)",
        "v-1":        "var(--v1)",
        "v-2":        "var(--v2)",
        "v-3":        "var(--v3)",
        "v-4":        "var(--v4)",
        // Static accents
        "v-blue":  "#0070F3",
        "v-blue-h":"#338ef7",
        "v-green": "#00CC88",
        "v-red":   "#FF3333",
        "v-amber": "#F5A623",
      },
      animation: {
        "pulse-dot": "pulse-dot 2s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};
