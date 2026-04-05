"use client"

import { usePathname } from "next/navigation"
import { PageShell } from "@/components/ui/PageShell"
import { theme } from "@/lib/theme"

const steps = ["setup", "receipt", "assign", "summary"] as const

export default function SplitLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const currentStep = steps.find((s) => pathname.includes(s))
  const currentIdx = currentStep ? steps.indexOf(currentStep) : -1

  return (
    <PageShell>
      <div
        style={{
          padding: "18px 24px 0",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <div
          style={{
            fontFamily: theme.fonts.heading,
            fontWeight: 800,
            fontSize: 20,
            color: theme.colors.textPrimary,
          }}
        >
          Split<span style={{ color: theme.colors.teal }}>Lah</span>
        </div>
        <div style={{ display: "flex", gap: 5 }}>
          {steps.map((s, i) => (
            <div
              key={s}
              style={{
                width: i === currentIdx ? 16 : 5,
                height: 5,
                borderRadius: theme.radius.full,
                background:
                  i === currentIdx
                    ? theme.colors.teal
                    : i < currentIdx
                    ? "rgba(78,205,196,0.3)"
                    : "rgba(255,255,255,0.1)",
                transition: "all 0.3s",
              }}
            />
          ))}
        </div>
      </div>
      {children}
    </PageShell>
  )
}
