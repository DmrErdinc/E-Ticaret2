import type { Config } from "tailwindcss";
import { fontFamily } from "tailwindcss/defaultTheme";
import animate from "tailwindcss-animate";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-inter)", ...fontFamily.sans],
        display: ["var(--font-cormorant)", ...fontFamily.serif],
      },
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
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
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        // HİERA brand colors
        HİERA: {
          50: "hsl(340, 60%, 97%)",
          100: "hsl(340, 55%, 93%)",
          200: "hsl(340, 50%, 85%)",
          300: "hsl(340, 45%, 74%)",
          400: "hsl(340, 42%, 62%)",
          500: "hsl(340, 40%, 50%)",
          600: "hsl(340, 42%, 40%)",
          700: "hsl(340, 45%, 32%)",
          800: "hsl(340, 48%, 24%)",
          900: "hsl(340, 50%, 16%)",
          950: "hsl(340, 55%, 10%)",
        },
        gold: {
          50: "hsl(45, 100%, 97%)",
          100: "hsl(45, 95%, 90%)",
          200: "hsl(45, 90%, 78%)",
          300: "hsl(43, 85%, 65%)",
          400: "hsl(42, 80%, 52%)",
          500: "hsl(40, 78%, 42%)",
          600: "hsl(38, 80%, 34%)",
          700: "hsl(36, 82%, 26%)",
          800: "hsl(34, 85%, 18%)",
          900: "hsl(32, 88%, 12%)",
        },
        cream: {
          50: "hsl(40, 60%, 99%)",
          100: "hsl(40, 55%, 97%)",
          200: "hsl(40, 50%, 94%)",
          300: "hsl(40, 45%, 88%)",
          400: "hsl(40, 40%, 80%)",
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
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
          from: { opacity: "0", transform: "translateY(10px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        "slide-in-right": {
          from: { transform: "translateX(100%)" },
          to: { transform: "translateX(0)" },
        },
        shimmer: {
          from: { backgroundPosition: "-200% 0" },
          to: { backgroundPosition: "200% 0" },
        },
        "marquee-left": {
          from: { transform: "translateX(0)" },
          to: { transform: "translateX(-50%)" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-8px)" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        "fade-in": "fade-in 0.4s ease-out",
        "slide-in-right": "slide-in-right 0.3s ease-out",
        shimmer: "shimmer 2s linear infinite",
        "marquee-left": "marquee-left 30s linear infinite",
        float: "float 3s ease-in-out infinite",
      },
      backgroundImage: {
        "gradient-HİERA":
          "linear-gradient(135deg, hsl(340, 40%, 50%) 0%, hsl(320, 50%, 40%) 100%)",
        "gradient-gold":
          "linear-gradient(135deg, hsl(45, 90%, 78%) 0%, hsl(40, 78%, 42%) 100%)",
        "gradient-cream":
          "linear-gradient(135deg, hsl(40, 60%, 99%) 0%, hsl(40, 45%, 88%) 100%)",
        shimmer:
          "linear-gradient(90deg, transparent 25%, rgba(255,255,255,0.4) 50%, transparent 75%)",
      },
    },
  },
  plugins: [animate],
};

export default config;
