import type { Config } from "tailwindcss";
import { tokens } from "./src/theme/design-tokens";

export default {
  darkMode: ["class"],
  content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      borderRadius: tokens.borderRadius,
      colors: tokens.colors,
      fontFamily: tokens.fontFamily,
      boxShadow: tokens.shadows,
      keyframes: {
        "accordion-down": {
          from: {
            height: "0",
          },
          to: {
            height: "var(--radix-accordion-content-height)",
          },
        },
        "accordion-up": {
          from: {
            height: "var(--radix-accordion-content-height)",
          },
          to: {
            height: "0",
          },
        },
      },
      animation: tokens.animation,
      // Mapping strict typography scale
      fontSize: {
        h1: [
          tokens.typography.h1.fontSize,
          {
            lineHeight: tokens.typography.h1.lineHeight,
            letterSpacing: tokens.typography.h1.letterSpacing,
            fontWeight: tokens.typography.h1.fontWeight,
          },
        ],
        h2: [
          tokens.typography.h2.fontSize,
          {
            lineHeight: tokens.typography.h2.lineHeight,
            letterSpacing: tokens.typography.h2.letterSpacing,
            fontWeight: tokens.typography.h2.fontWeight,
          },
        ],
        h3: [
          tokens.typography.h3.fontSize,
          {
            lineHeight: tokens.typography.h3.lineHeight,
            letterSpacing: tokens.typography.h3.letterSpacing,
            fontWeight: tokens.typography.h3.fontWeight,
          },
        ],
        h4: [
          tokens.typography.h4.fontSize,
          {
            lineHeight: tokens.typography.h4.lineHeight,
            letterSpacing: tokens.typography.h4.letterSpacing,
            fontWeight: tokens.typography.h4.fontWeight,
          },
        ],
        h5: [
          tokens.typography.h5.fontSize,
          {
            lineHeight: tokens.typography.h5.lineHeight,
            letterSpacing: tokens.typography.h5.letterSpacing,
            fontWeight: tokens.typography.h5.fontWeight,
          },
        ],
        body: [
          tokens.typography.body.fontSize,
          {
            lineHeight: tokens.typography.body.lineHeight,
            fontWeight: tokens.typography.body.fontWeight,
          },
        ],
        small: [
          tokens.typography.small.fontSize,
          {
            lineHeight: tokens.typography.small.lineHeight,
            fontWeight: tokens.typography.small.fontWeight,
          },
        ],
      },
    },
  },
  plugins: [require("tailwindcss-animate"), require("@tailwindcss/typography")],
} satisfies Config;
