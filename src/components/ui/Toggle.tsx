"use client"

import { theme } from "@/lib/theme"

interface ToggleProps {
  val: boolean
  set: (v: boolean) => void
}

export function Toggle({ val, set }: ToggleProps) {
  return (
    <div
      onClick={() => set(!val)}
      style={{
        width: 38,
        height: 22,
        borderRadius: theme.radius.full,
        background: val ? theme.colors.teal : "rgba(255,255,255,0.13)",
        cursor: "pointer",
        position: "relative",
        transition: "background 0.2s",
        flexShrink: 0,
      }}
    >
      <div
        style={{
          position: "absolute",
          top: 3,
          left: val ? 19 : 3,
          width: 16,
          height: 16,
          borderRadius: "50%",
          background: "#fff",
          transition: "left 0.2s",
        }}
      />
    </div>
  )
}
