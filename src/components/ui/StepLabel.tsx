"use client"

import { theme } from "@/lib/theme"

interface StepLabelProps {
  step: keyof typeof theme.stepColors
  text: string
}

export function StepLabel({ step, text }: StepLabelProps) {
  return (
    <div
      style={{
        fontSize: 11,
        fontWeight: 700,
        color: theme.stepColors[step],
        letterSpacing: 2.5,
        textTransform: "uppercase",
        marginBottom: 6,
      }}
    >
      {text}
    </div>
  )
}
