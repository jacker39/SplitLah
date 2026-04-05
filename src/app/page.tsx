"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { theme } from "@/lib/theme"
import { PageShell } from "@/components/ui/PageShell"
import { Avatar } from "@/components/ui/Avatar"
import { PrimaryButton } from "@/components/ui/PrimaryButton"
import type { HistoryEntry } from "@/lib/types"

const HISTORY_KEY = "splitlah_history_v2"

function loadHistory(): HistoryEntry[] {
  try {
    return JSON.parse(localStorage.getItem(HISTORY_KEY) || "[]")
  } catch {
    return []
  }
}

export default function HomePage() {
  const router = useRouter()
  const [history, setHistory] = useState<HistoryEntry[]>([])

  useEffect(() => {
    setHistory(loadHistory())
  }, [])

  return (
    <PageShell>
      <div style={{ padding: `32px ${theme.spacing.pagePadding} 60px` }}>
        {/* Logo */}
        <div style={{ textAlign: "center", marginBottom: 36 }}>
          <div style={{ fontSize: 60, marginBottom: 10, lineHeight: 1 }}>&#x1F9FE;</div>
          <div
            style={{
              fontFamily: theme.fonts.heading,
              fontWeight: 800,
              fontSize: 36,
              color: theme.colors.textPrimary,
              letterSpacing: -1.5,
            }}
          >
            Split<span style={{ color: theme.colors.teal }}>Lah</span>
          </div>
          <div
            style={{
              fontSize: 13,
              color: theme.colors.textMuted,
              marginTop: 6,
            }}
          >
            Bill splitting for Malaysians
          </div>
        </div>

        <PrimaryButton
          onClick={() => router.push("/split/setup")}
          style={{
            padding: "18px 0",
            fontSize: 17,
            borderRadius: theme.radius.xl,
            boxShadow: "0 8px 32px rgba(78,205,196,0.3)",
            marginBottom: 40,
          }}
        >
          + New Split
        </PrimaryButton>

        {/* Recent bills */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 14,
          }}
        >
          <div
            style={{
              fontSize: 11,
              color: theme.colors.textMuted,
              fontWeight: 700,
              letterSpacing: 2.5,
              textTransform: "uppercase",
            }}
          >
            Recent Bills
          </div>
          {history.length > 0 && (
            <button
              onClick={() => {
                localStorage.removeItem(HISTORY_KEY)
                setHistory([])
              }}
              style={{
                fontSize: 12,
                color: "rgba(255,107,107,0.6)",
                background: "none",
                border: "none",
                cursor: "pointer",
                fontFamily: theme.fonts.body,
              }}
            >
              Clear all
            </button>
          )}
        </div>

        {history.length === 0 ? (
          <div
            style={{
              border: "1.5px dashed rgba(255,255,255,0.09)",
              borderRadius: theme.radius.xl,
              padding: "40px 24px",
              textAlign: "center",
            }}
          >
            <div style={{ fontSize: 34, marginBottom: 10 }}>&#127836;</div>
            <div style={{ color: theme.colors.textMuted, fontSize: 14 }}>
              Your past splits will appear here
            </div>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {history.map((entry, i) => {
              const total = entry.results.reduce((s, r) => s + r.amount, 0)
              const friendsList = entry.results.filter((r) => !r.isMe)
              const dateStr = new Date(entry.date).toLocaleDateString("en-MY", {
                day: "numeric",
                month: "short",
                year: "numeric",
              })
              return (
                <button
                  key={i}
                  onClick={() => {
                    if (entry.id) {
                      router.push(`/bill/${entry.id}`)
                    }
                  }}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                    padding: theme.spacing.cardPadding,
                    background: theme.colors.bgCard,
                    borderRadius: theme.radius.lg,
                    border: `1px solid ${theme.colors.border}`,
                    cursor: entry.id ? "pointer" : "default",
                    textAlign: "left",
                    fontFamily: theme.fonts.body,
                    width: "100%",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      position: "relative",
                      width: Math.min(entry.results.length, 4) * 20 + 12,
                      height: 32,
                      flexShrink: 0,
                    }}
                  >
                    {entry.results.slice(0, 4).map((r, ri) => (
                      <div
                        key={ri}
                        style={{ position: "absolute", left: ri * 20 }}
                      >
                        <Avatar name={r.name} color={r.color} size={32} />
                      </div>
                    ))}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div
                      style={{
                        color: theme.colors.textPrimary,
                        fontWeight: 600,
                        fontSize: 14,
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                      }}
                    >
                      {entry.results.map((r) => r.name.split(" ")[0]).join(", ")}
                    </div>
                    <div
                      style={{
                        color: theme.colors.textMuted,
                        fontSize: 12,
                        marginTop: 1,
                      }}
                    >
                      {dateStr} &middot; {friendsList.length} friend
                      {friendsList.length !== 1 ? "s" : ""}
                    </div>
                  </div>
                  <div style={{ textAlign: "right", flexShrink: 0 }}>
                    <div
                      style={{
                        color: theme.colors.teal,
                        fontWeight: 800,
                        fontSize: 16,
                        fontFamily: theme.fonts.heading,
                      }}
                    >
                      RM {total.toFixed(2)}
                    </div>
                    <div
                      style={{
                        fontSize: 11,
                        color: theme.colors.textMuted,
                        marginTop: 2,
                      }}
                    >
                      Tap to open &rarr;
                    </div>
                  </div>
                </button>
              )
            })}
          </div>
        )}
      </div>
    </PageShell>
  )
}
