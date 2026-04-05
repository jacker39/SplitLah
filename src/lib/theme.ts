export const theme = {
  colors: {
    bg: "#0d0d1a",
    bgCard: "rgba(255,255,255,0.05)",
    bgCardHover: "rgba(255,255,255,0.08)",
    border: "rgba(255,255,255,0.08)",
    borderActive: "rgba(78,205,196,0.35)",

    teal: "#4ECDC4",
    tealDark: "#44A08D",
    red: "#FF6B6B",
    yellow: "#FFE66D",
    yellowDark: "#F9A825",
    green: "#A8E6CF",
    pink: "#FF8B94",
    purple: "#B5B9FF",
    blue: "#1d7ed8",
    blueDark: "#1558a8",

    textPrimary: "#ffffff",
    textSecondary: "rgba(255,255,255,0.55)",
    textMuted: "rgba(255,255,255,0.3)",
    textDisabled: "rgba(255,255,255,0.2)",

    personColors: [
      "#FF6B6B",
      "#4ECDC4",
      "#FFE66D",
      "#A8E6CF",
      "#FF8B94",
      "#B5B9FF",
      "#FFDAC1",
      "#E2F0CB",
    ],
  },
  fonts: {
    heading: "'Syne', sans-serif",
    body: "'DM Sans', sans-serif",
  },
  radius: {
    sm: "10px",
    md: "14px",
    lg: "16px",
    xl: "18px",
    full: "9999px",
  },
  spacing: {
    pagePadding: "22px",
    cardPadding: "14px 16px",
    sectionGap: "10px",
  },
  maxWidth: "430px",
  stepColors: {
    setup: "#4ECDC4",
    receipt: "#FFE66D",
    assign: "#A8E6CF",
    summary: "#FF8B94",
  },
} as const
