/**
 * Shared Tailwind preset using the exact PrepMaster DESIGN.md §2 tokens.
 * Light mode only — no dark mode toggle or alternate colour palette.
 */
/** @type {import("tailwindcss").Config} */
module.exports = {
  theme: {
    colors: {
      transparent: "transparent",
      current: "currentColor",
      primary: "var(--color-primary, #19244E)",
      secondary: "var(--color-secondary, #354B9B)",
      accent: "var(--color-accent, #C4E7E5)",
      success: "var(--color-success, #38836B)",
      danger: "var(--color-danger, #D94B45)",
      warning: "var(--color-warning, #E99A35)",
      white: "var(--color-white, #FFFFFF)",
      background: "var(--color-background, #F7F8FC)",
      surface: "var(--color-surface, #FFFFFF)",
      text: "var(--color-text, #252B3B)",
      muted: "var(--color-muted, #697386)",
      border: "var(--color-border, #E3E7F0)",
    },
    fontFamily: {
      sans: [
        "Inter",
        "ui-sans-serif",
        "system-ui",
        "-apple-system",
        "BlinkMacSystemFont",
        '"Segoe UI"',
        "sans-serif",
      ],
    },
    spacing: {
      0: "0px",
      1: "4px",
      2: "8px",
      3: "12px",
      4: "16px",
      5: "20px",
      6: "24px",
      8: "32px",
      10: "40px",
      12: "48px",
      16: "64px",
      64: "256px",
    },
    extend: {
      borderRadius: {
        sm: "4px",
        md: "6px",
        lg: "8px",
        xl: "12px",
      },
      fontSize: {
        "page-title": ["26px", { lineHeight: "34px", fontWeight: "700" }],
        "section-title": ["20px", { lineHeight: "26px", fontWeight: "600" }],
        question: ["18px", { lineHeight: "28px", fontWeight: "500" }],
        body: ["14px", { lineHeight: "20px", fontWeight: "400" }],
        label: ["13px", { lineHeight: "18px", fontWeight: "500" }],
        meta: ["12px", { lineHeight: "16px", fontWeight: "400" }],
        timer: ["20px", { lineHeight: "24px", fontWeight: "700" }],
        palette: ["13px", { lineHeight: "16px", fontWeight: "600" }],
      },
    },
  },
  plugins: [],
};
