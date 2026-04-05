"use client"

import { theme } from "@/lib/theme"

interface BackButtonProps {
  onClick: () => void
  label?: string
}

export function BackButton({ onClick, label = "Back" }: BackButtonProps) {
  return (
    <button
      onClick={onClick}
      style={{
        background: "none",
        border: "none",
        color: theme.colors.textMuted,
        fontSize: 14,
        cursor: "pointer",
        marginBottom: 24,
        padding: 0,
        fontFamily: theme.fonts.body,
      }}
    >
      &larr; {label}
    </button>
  )
}
