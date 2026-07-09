export const tokens = {
  colors: {
    background: "var(--background)",
    foreground: "var(--foreground)",
    card: {
      DEFAULT: "var(--card)",
      foreground: "var(--card-foreground)",
    },
    popover: {
      DEFAULT: "var(--popover)",
      foreground: "var(--popover-foreground)",
    },
    primary: {
      DEFAULT: "var(--primary)",
      foreground: "var(--primary-foreground)",
    },
    secondary: {
      DEFAULT: "var(--secondary)",
      foreground: "var(--secondary-foreground)",
    },
    muted: {
      DEFAULT: "var(--muted)",
      foreground: "var(--muted-foreground)",
    },
    accent: {
      DEFAULT: "var(--accent)",
      foreground: "var(--accent-foreground)",
    },
    destructive: {
      DEFAULT: "var(--destructive)",
      foreground: "var(--destructive-foreground)",
    },
    success: {
      DEFAULT: "var(--success)",
      foreground: "var(--success-foreground)",
    },
    border: "var(--border)",
    input: "var(--input)",
    ring: "var(--ring)",
    chart: {
      "1": "var(--chart-1)",
      "2": "var(--chart-2)",
      "3": "var(--chart-3)",
      "4": "var(--chart-4)",
      "5": "var(--chart-5)",
    },
    sidebar: {
      DEFAULT: "var(--sidebar)",
      foreground: "var(--sidebar-foreground)",
      primary: "var(--sidebar-primary)",
      "primary-foreground": "var(--sidebar-primary-foreground)",
      accent: "var(--sidebar-accent)",
      "accent-foreground": "var(--sidebar-accent-foreground)",
      border: "var(--sidebar-border)",
      ring: "var(--sidebar-ring)",
    },
  },
  borderRadius: {
    lg: "var(--radius)", // 1.3rem
    md: "calc(var(--radius) - 2px)",
    sm: "calc(var(--radius) - 4px)",
    full: "9999px",
  },
  shadows: {
    "2xs": "var(--shadow-2xs)",
    xs: "var(--shadow-xs)",
    sm: "var(--shadow-sm)",
    DEFAULT: "var(--shadow)",
    md: "var(--shadow-md)",
    lg: "var(--shadow-lg)",
    xl: "var(--shadow-xl)",
    "2xl": "var(--shadow-2xl)",
  },
  fontFamily: {
    sans: "var(--font-sans)",
    serif: "var(--font-serif)",
    mono: "var(--font-mono)",
  },
  // Mathematical Typography Scale (Typescale: 1.250 - Major Third)
  typography: {
    h1: {
      fontSize: "3.052rem",
      lineHeight: "1.2",
      letterSpacing: "-0.02em",
      fontWeight: "700",
    },
    h2: {
      fontSize: "2.441rem",
      lineHeight: "1.25",
      letterSpacing: "-0.01em",
      fontWeight: "600",
    },
    h3: {
      fontSize: "1.953rem",
      lineHeight: "1.3",
      letterSpacing: "0em",
      fontWeight: "600",
    },
    h4: {
      fontSize: "1.563rem",
      lineHeight: "1.4",
      letterSpacing: "0em",
      fontWeight: "600",
    },
    h5: {
      fontSize: "1.25rem",
      lineHeight: "1.5",
      letterSpacing: "0em",
      fontWeight: "600",
    },
    body: {
      fontSize: "1rem",
      lineHeight: "1.6",
      fontWeight: "400",
    },
    small: {
      fontSize: "0.8rem",
      lineHeight: "1.5",
      fontWeight: "400",
    },
  },
  animation: {
    accordionDown: "accordion-down 0.2s ease-out",
    accordionUp: "accordion-up 0.2s ease-out",
  },
} as const;
