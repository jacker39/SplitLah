"use client"

import { theme } from "@/lib/theme"
import type { CSSProperties, ReactNode } from "react"

interface PrimaryButtonProps {
  onClick?: () => void
  disabled?: boolean
  children: ReactNode
  style?: CSSProperties
  variant?: "primary" | "ghost" | "accent" | "green" | "teal"
}

export function PrimaryButton({
  onClick,
  disabled,
  children,
  style: s = {},
  variant = "primary",
}: PrimaryButtonProps) {
  const base: CSSProperties = {
    width: "100%",
    padding: "15px 0",
    borderRadius: theme.radius.lg,
    border: "none",
    fontSize: 15,
    fontWeight: 700,
    cursor: disabled ? "not-allowed" : "pointer",
    fontFamily: theme.fonts.heading,
    transition: "opacity 0.15s, transform 0.15s",
  }

  const variants: Record<string, CSSProperties> = {
    primary: {
      background: disabled
        ? "rgba(255,255,255,0.07)"
        : `linear-gradient(135deg, ${theme.colors.teal}, ${theme.colors.tealDark})`,
      color: disabled ? theme.colors.textDisabled : theme.colors.bg,
    },
    ghost: {
      background: "transparent",
      border: `1.5px solid ${theme.colors.border}`,
      color: theme.colors.textSecondary,
    },
    accent: {
      background: `linear-gradient(135deg, ${theme.colors.yellow}, ${theme.colors.yellowDark})`,
      color: theme.colors.bg,
    },
    green: {
      background: disabled
        ? "rgba(255,255,255,0.07)"
        : `linear-gradient(135deg, ${theme.colors.green}, ${theme.colors.teal})`,
      color: disabled ? theme.colors.textDisabled : theme.colors.bg,
    },
    teal: {
      background: "rgba(78,205,196,0.13)",
      color: theme.colors.teal,
    },
  }

  return (
    <button
      onClick={disabled ? undefined : onClick}
      style={{ ...base, ...variants[variant], ...s }}
    >
      {children}
    </button>
  )
}
