"use client"

import { useState } from "react"
import { theme } from "@/lib/theme"

interface DetailRowProps {
  label: string
  value: string
}

export function DetailRow({ label, value }: DetailRowProps) {
  const [copied, setCopied] = useState(false)

  const doCopy = () => {
    navigator.clipboard
      .writeText(value)
      .then(() => {
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
      })
      .catch(() => fallbackCopy())
  }

  const fallbackCopy = () => {
    const el = document.createElement("textarea")
    el.value = value
    el.style.cssText = "position:fixed;top:0;left:0;opacity:0;"
    document.body.appendChild(el)
    el.focus()
    el.select()
    try {
      document.execCommand("copy")
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // ignore
    }
    document.body.removeChild(el)
  }

  return (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 12,
      }}
    >
      <div>
        <div style={{ fontSize: 11, color: theme.colors.textMuted, marginBottom: 2 }}>
          {label}
        </div>
        <div style={{ color: theme.colors.textPrimary, fontSize: 14, fontWeight: 500 }}>
          {value}
        </div>
      </div>
      <button
        onClick={doCopy}
        style={{
          padding: "7px 14px",
          borderRadius: theme.radius.full,
          border: "none",
          cursor: "pointer",
          background: copied ? "rgba(168,230,207,0.2)" : "rgba(78,205,196,0.13)",
          color: copied ? theme.colors.green : theme.colors.teal,
          fontSize: 12,
          fontWeight: 700,
          fontFamily: theme.fonts.body,
          flexShrink: 0,
          transition: "all 0.2s",
        }}
      >
        {copied ? "\u2713 Copied" : "Copy"}
      </button>
    </div>
  )
}
