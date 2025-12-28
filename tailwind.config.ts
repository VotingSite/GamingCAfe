import type { Config } from "tailwindcss";

export default {
  darkMode: ["class"],
  content: ["./pages/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./app/**/*.{ts,tsx}", "./src/**/*.{ts,tsx}"],
  prefix: "",
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Orbitron', 'Inter', 'sans-serif'],
      },
      colors: {
        border: {
          DEFAULT: "hsl(var(--border))",
          glow: "hsl(var(--border-glow))",
        },
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: {
          DEFAULT: "hsl(var(--background))",
          elevated: "hsl(var(--background-elevated))",
          surface: "hsl(var(--background-surface))",
        },
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
          glow: "hsl(var(--primary-glow))",
          dim: "hsl(var(--primary-dim))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
          glow: "hsl(var(--secondary-glow))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
          glow: "hsl(var(--accent-glow))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
          glass: "hsl(var(--card-glass))",
          reflective: "hsl(var(--card-reflective))",
        },
        neon: {
          green: "hsl(var(--neon-green))",
          "green-glow": "hsl(var(--neon-green-glow))",
          cyan: "hsl(var(--neon-cyan))",
          "cyan-glow": "hsl(var(--neon-cyan-glow))",
          "cyan-dim": "hsl(var(--neon-cyan-dim))",
          magenta: "hsl(var(--neon-magenta))",
          "magenta-glow": "hsl(var(--neon-magenta-glow))",
          "magenta-dim": "hsl(var(--neon-magenta-dim))",
        },
        gold: {
          DEFAULT: "hsl(var(--gold))",
          glow: "hsl(var(--gold-glow))",
          dim: "hsl(var(--gold-dim))",
        },
        rtx: {
          purple: "hsl(var(--rtx-purple))",
          "purple-glow": "hsl(var(--rtx-purple-glow))",
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
        xl: "calc(var(--radius) + 4px)",
        "2xl": "calc(var(--radius) + 8px)",
      },
      boxShadow: {
        'rtx': 'var(--shadow-rtx)',
        'glow-soft': 'var(--shadow-glow-soft)',
        'glow-intense': 'var(--shadow-glow-intense)',
        'volumetric': 'var(--shadow-volumetric)',
        'inner-glow': 'var(--shadow-inner-glow)',
        'ambient': 'var(--shadow-ambient)',
        'card': 'var(--shadow-card)',
        'button': 'var(--shadow-button)',
        'depth': 'var(--shadow-depth)',
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
        "fade-in": {
          "0%": { opacity: "0", transform: "translateY(20px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "slide-in": {
          "0%": { opacity: "0", transform: "translateX(-20px)" },
          "100%": { opacity: "1", transform: "translateX(0)" },
        },
        "scale-in": {
          "0%": { opacity: "0", transform: "scale(0.95)" },
          "100%": { opacity: "1", transform: "scale(1)" },
        },
        "glow-pulse": {
          "0%, 100%": { boxShadow: "0 0 20px hsl(var(--neon-green) / 0.3), 0 0 40px hsl(var(--neon-green) / 0.15)" },
          "50%": { boxShadow: "0 0 40px hsl(var(--neon-green) / 0.5), 0 0 80px hsl(var(--neon-cyan) / 0.3), 0 0 120px hsl(var(--rtx-purple) / 0.2)" },
        },
        "float": {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-20px)" },
        },
        "shimmer": {
          "0%": { backgroundPosition: "-200% center" },
          "100%": { backgroundPosition: "200% center" },
        },
        "pulse-glow": {
          "0%, 100%": { opacity: "0.6" },
          "50%": { opacity: "1" },
        },
        "border-rotate": {
          "0%": { backgroundPosition: "0% center" },
          "100%": { backgroundPosition: "400% center" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        "fade-in": "fade-in 0.6s ease-out",
        "slide-in": "slide-in 0.5s ease-out",
        "scale-in": "scale-in 0.4s ease-out",
        "glow-pulse": "glow-pulse 3s ease-in-out infinite",
        "float": "float 6s ease-in-out infinite",
        "shimmer": "shimmer 3s linear infinite",
        "pulse-glow": "pulse-glow 2s ease-in-out infinite",
        "border-rotate": "border-rotate 4s linear infinite",
      },
      backgroundImage: {
        'gradient-rtx': 'var(--gradient-rtx)',
        'gradient-cinematic': 'var(--gradient-cinematic)',
        'gradient-glass': 'var(--gradient-glass)',
        'gradient-holographic': 'var(--gradient-holographic)',
        'gradient-emissive': 'var(--gradient-emissive)',
        'gradient-surface': 'var(--gradient-surface)',
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
} satisfies Config;
