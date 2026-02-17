import type { Config } from "tailwindcss";

export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        // Japanese minimal — flat pastels, GitHub/ChatGPT palette
        surface: {
          DEFAULT: "#ffffff",
          alt: "#f6f8fa",
          hover: "#f0f2f5",
          active: "#ebedf0",
        },
        border: {
          DEFAULT: "#d0d7de",
          light: "#e5e8eb",
        },
        fg: {
          DEFAULT: "#1f2328",
          secondary: "#656d76",
          muted: "#8b949e",
          faint: "#b1bac4",
        },
        // Verdict colors — flat, not neon
        allow: "#1a7f37",
        "allow-bg": "#dafbe1",
        block: "#cf222e",
        "block-bg": "#ffebe9",
        pending: "#9a6700",
        "pending-bg": "#fff8c5",
        escalate: "#8250df",
        "escalate-bg": "#fbefff",
        // Context pastels
        ctx: {
          payments: "#dbeafe",
          "payments-fg": "#1d4ed8",
          email: "#d1fae5",
          "email-fg": "#047857",
          messaging: "#ede9fe",
          "messaging-fg": "#6d28d9",
          files: "#fef3c7",
          "files-fg": "#92400e",
          code: "#f1f5f9",
          "code-fg": "#475569",
          crypto: "#fce7f3",
          "crypto-fg": "#be185d",
        },
        // Accent
        accent: "#0969da",
        "accent-hover": "#0550ae",
      },
      fontFamily: {
        sans: [
          "Inter",
          "-apple-system",
          "BlinkMacSystemFont",
          "system-ui",
          "sans-serif",
        ],
        mono: ["JetBrains Mono", "SF Mono", "Consolas", "monospace"],
      },
      borderRadius: {
        none: "0",
      },
      animation: {
        "fade-in": "fade-in 0.15s ease-out",
        "slide-up": "slide-up 0.2s ease-out",
        pulse: "pulse-dot 2s ease-in-out infinite",
      },
      keyframes: {
        "fade-in": {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        "slide-up": {
          "0%": { opacity: "0", transform: "translateY(4px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "pulse-dot": {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.4" },
        },
      },
    },
  },
  plugins: [],
} satisfies Config;
