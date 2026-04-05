"use client"

import { theme } from "@/lib/theme"

interface AvatarProps {
  name: string
  color: string
  size?: number
}

export function Avatar({ name, color, size = 36 }: AvatarProps) {
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: "50%",
        background: color,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontWeight: 700,
        fontSize: size * 0.38,
        color: theme.colors.bg,
        flexShrink: 0,
        border: "2px solid rgba(255,255,255,0.18)",
        fontFamily: theme.fonts.heading,
      }}
    >
      {(name || "?")[0].toUpperCase()}
    </div>
  )
}
