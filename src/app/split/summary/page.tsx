"use client"

import { useState, useRef, useEffect } from "react"
import { useRouter } from "next/navigation"
import { theme } from "@/lib/theme"
import { useSplitStore } from "@/lib/split-store"
import { Avatar } from "@/components/ui/Avatar"
import { BackButton } from "@/components/ui/BackButton"
import { StepLabel } from "@/components/ui/StepLabel"
import { PrimaryButton } from "@/components/ui/PrimaryButton"
import type { Person } from "@/lib/types"

const HISTORY_KEY = "splitlah_history_v2"
const QR_KEY = "splitlah_qr"
const ACCT_KEY = "splitlah_acct"
const KNOWN_NAMES_KEY = "splitlah_known_names"

function saveToHistory(entry: { id?: string; results: Person[]; date: string }) {
  try {
    const h = JSON.parse(localStorage.getItem(HISTORY_KEY) || "[]")
    h.unshift(entry)
    localStorage.setItem(HISTORY_KEY, JSON.stringify(h.slice(0, 20)))
  } catch {
    // ignore
  }
}

function updateKnownNames(names: string[]) {
  try {
    const existing: string[] = JSON.parse(localStorage.getItem(KNOWN_NAMES_KEY) || "[]")
    const merged = Array.from(new Set([...names, ...existing])).slice(0, 50)
    localStorage.setItem(KNOWN_NAMES_KEY, JSON.stringify(merged))
  } catch {
    // ignore
  }
}

export default function SummaryPage() {
  const router = useRouter()
  const people = useSplitStore((s) => s.people)
  const reset = useSplitStore((s) => s.reset)

  const [paid, setPaid] = useState<Record<string, boolean>>({})
  const [qrImage, setQrImage] = useState<string | null>(null)
  const [acctName, setAcctName] = useState("")
  const [acctNumber, setAcctNumber] = useState("")
  const [showAcctEdit, setShowAcctEdit] = useState(false)
  const [billLink, setBillLink] = useState<string | null>(null)
  const [generating, setGenerating] = useState(false)
  const [copied, setCopied] = useState<string | null>(null)
  const [shareSupported, setShareSupported] = useState(false)
  const qrRef = useRef<HTMLInputElement>(null)

  const me = people.find((r) => r.isMe)
  const friends = people.filter((r) => !r.isMe)
  const total = people.reduce((s, r) => s + r.amount, 0)
  const paidCount = friends.filter((f) => paid[f.name]).length

  useEffect(() => {
    try {
      setQrImage(localStorage.getItem(QR_KEY) || null)
      const acct = JSON.parse(localStorage.getItem(ACCT_KEY) || "{}")
      setAcctName(acct.name || "")
      setAcctNumber(acct.number || "")
    } catch {
      // ignore
    }
    setShareSupported(typeof navigator !== "undefined" && !!navigator.share)
  }, [])

  const handleQrUpload = (file: File) => {
    const reader = new FileReader()
    reader.onload = () => {
      const dataUrl = reader.result as string
      setQrImage(dataUrl)
      try {
        localStorage.setItem(QR_KEY, dataUrl)
      } catch {
        // ignore
      }
    }
    reader.readAsDataURL(file)
  }

  const saveAcct = () => {
    try {
      localStorage.setItem(
        ACCT_KEY,
        JSON.stringify({ name: acctName, number: acctNumber })
      )
    } catch {
      // ignore
    }
    setShowAcctEdit(false)
  }

  const generateLink = async () => {
    setGenerating(true)
    try {
      const billDate = new Date().toLocaleDateString("en-MY", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
      const payload = {
        payerName: me?.name || "Someone",
        billDate,
        acctName,
        acctNumber,
        qrImage,
        results: people,
      }
      const resp = await fetch("/api/bills", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })
      const { id } = await resp.json()
      const baseUrl =
        process.env.NEXT_PUBLIC_BASE_URL || window.location.origin
      const link = `${baseUrl}/bill/${id}`
      setBillLink(link)

      saveToHistory({ id, results: people, date: new Date().toISOString() })
      updateKnownNames(people.map((p) => p.name))
    } catch {
      alert("Failed to generate link. Please try again.")
    }
    setGenerating(false)
  }

  const handleCopyLink = () => {
    if (!billLink) return
    navigator.clipboard
      .writeText(billLink)
      .then(() => {
        setCopied("link")
        setTimeout(() => setCopied(null), 2000)
      })
      .catch(() => {
        const el = document.createElement("textarea")
        el.value = billLink
        el.style.cssText = "position:fixed;top:0;left:0;opacity:0;"
        document.body.appendChild(el)
        el.focus()
        el.select()
        try {
          document.execCommand("copy")
          setCopied("link")
          setTimeout(() => setCopied(null), 2000)
        } catch {
          // ignore
        }
        document.body.removeChild(el)
      })
  }

  const handleCopyMessage = () => {
    if (!billLink) return
    const msg = `Hey everyone! \u{1F9FE} Here's your share for our meal.\nTap the link, pick your name, and pay:\n\n${billLink}\n\nTotal: RM ${total.toFixed(2)} \u00B7 Powered by SplitLah \u{1F1F2}\u{1F1FE}`
    navigator.clipboard
      .writeText(msg)
      .then(() => {
        setCopied("msg")
        setTimeout(() => setCopied(null), 2000)
      })
      .catch(() => {
        const el = document.createElement("textarea")
        el.value = msg
        el.style.cssText = "position:fixed;top:0;left:0;opacity:0;"
        document.body.appendChild(el)
        el.focus()
        el.select()
        try {
          document.execCommand("copy")
          setCopied("msg")
          setTimeout(() => setCopied(null), 2000)
        } catch {
          // ignore
        }
        document.body.removeChild(el)
      })
  }

  const handleShare = async () => {
    if (!billLink) return
    try {
      await navigator.share({
        title: "SplitLah \u2013 Your share",
        text: `Here's your share for our meal. Tap to check and pay:`,
        url: billLink,
      })
    } catch {
      // user cancelled
    }
  }

  const handleReset = () => {
    reset()
    router.push("/")
  }

  return (
    <div style={{ padding: `20px ${theme.spacing.pagePadding} 60px` }}>
      <BackButton onClick={() => router.push("/split/assign")} />
      <StepLabel step="summary" text="Done!" />
      <div
        style={{
          fontFamily: theme.fonts.heading,
          fontWeight: 800,
          fontSize: 26,
          color: theme.colors.textPrimary,
          marginBottom: 22,
        }}
      >
        Here&apos;s the split &#127881;
      </div>

      {/* Total card */}
      <div
        style={{
          background: `linear-gradient(135deg,rgba(78,205,196,0.12),rgba(168,230,207,0.06))`,
          border: `1px solid rgba(78,205,196,0.2)`,
          borderRadius: theme.radius.xl,
          padding: "22px 20px",
          marginBottom: 16,
          textAlign: "center",
        }}
      >
        <div style={{ fontSize: 13, color: "rgba(255,255,255,0.4)", marginBottom: 4 }}>
          Total Bill
        </div>
        <div
          style={{
            fontSize: 40,
            fontWeight: 800,
            color: theme.colors.teal,
            fontFamily: theme.fonts.heading,
          }}
        >
          RM {total.toFixed(2)}
        </div>
        <div
          style={{
            fontSize: 13,
            color:
              paidCount === friends.length
                ? theme.colors.green
                : theme.colors.textMuted,
            marginTop: 6,
          }}
        >
          {paidCount === friends.length
            ? "\u2705 All marked paid"
            : `${paidCount}/${friends.length} marked paid`}
        </div>
      </div>

      {/* Payment details */}
      <div
        style={{
          background: theme.colors.bgCard,
          border: `1px solid ${theme.colors.border}`,
          borderRadius: theme.radius.lg,
          padding: theme.spacing.cardPadding,
          marginBottom: 14,
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: qrImage || showAcctEdit ? 14 : 0,
          }}
        >
          <div>
            <div style={{ color: theme.colors.textPrimary, fontWeight: 600, fontSize: 14 }}>
              &#128179; Your payment details
            </div>
            <div style={{ color: theme.colors.textMuted, fontSize: 12, marginTop: 2 }}>
              Appears on friends&apos; payment page
            </div>
          </div>
          <div style={{ display: "flex", gap: 6 }}>
            <button
              onClick={() => qrRef.current?.click()}
              style={{
                padding: "7px 12px",
                borderRadius: theme.radius.full,
                border: "none",
                background: "rgba(78,205,196,0.13)",
                color: theme.colors.teal,
                fontSize: 11,
                fontWeight: 700,
                cursor: "pointer",
                fontFamily: theme.fonts.body,
              }}
            >
              {qrImage ? "\u{1F504} QR" : "+ QR"}
            </button>
            <button
              onClick={() => setShowAcctEdit(!showAcctEdit)}
              style={{
                padding: "7px 12px",
                borderRadius: theme.radius.full,
                border: "none",
                background: "rgba(255,255,255,0.08)",
                color: theme.colors.textSecondary,
                fontSize: 11,
                fontWeight: 700,
                cursor: "pointer",
                fontFamily: theme.fonts.body,
              }}
            >
              Edit
            </button>
          </div>
        </div>
        {qrImage && (
          <div style={{ textAlign: "center", marginBottom: 12 }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={qrImage}
              alt="DuitNow QR"
              style={{
                maxWidth: 130,
                borderRadius: 12,
                border: "2px solid rgba(78,205,196,0.2)",
              }}
            />
          </div>
        )}
        {(acctName || acctNumber) && !showAcctEdit && (
          <div style={{ fontSize: 13, color: theme.colors.textSecondary }}>
            {acctName}
            {acctName && acctNumber && " \u00B7 "}
            {acctNumber}
          </div>
        )}
        {showAcctEdit && (
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <input
              value={acctName}
              onChange={(e) => setAcctName(e.target.value)}
              placeholder="Your account name"
              style={{
                padding: "11px 14px",
                borderRadius: 12,
                border: "1px solid rgba(255,255,255,0.12)",
                background: theme.colors.bgCard,
                color: theme.colors.textPrimary,
                fontSize: 14,
                outline: "none",
                fontFamily: theme.fonts.body,
              }}
            />
            <input
              value={acctNumber}
              onChange={(e) => setAcctNumber(e.target.value)}
              placeholder="Phone / DuitNow ID"
              style={{
                padding: "11px 14px",
                borderRadius: 12,
                border: "1px solid rgba(255,255,255,0.12)",
                background: theme.colors.bgCard,
                color: theme.colors.textPrimary,
                fontSize: 14,
                outline: "none",
                fontFamily: theme.fonts.body,
              }}
            />
            <button
              onClick={saveAcct}
              style={{
                padding: 11,
                borderRadius: 12,
                border: "none",
                background: `linear-gradient(135deg, ${theme.colors.teal}, ${theme.colors.tealDark})`,
                color: theme.colors.bg,
                fontWeight: 700,
                cursor: "pointer",
                fontFamily: theme.fonts.heading,
              }}
            >
              Save
            </button>
          </div>
        )}
        <input
          ref={qrRef}
          type="file"
          accept="image/*"
          style={{ display: "none" }}
          onChange={(e) => e.target.files?.[0] && handleQrUpload(e.target.files[0])}
        />
      </div>

      {/* My share */}
      {me && (
        <div
          style={{
            background: "rgba(255,139,148,0.07)",
            border: "1px solid rgba(255,139,148,0.18)",
            borderRadius: theme.radius.lg,
            padding: theme.spacing.cardPadding,
            marginBottom: 12,
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <Avatar name={me.name} color={me.color} size={40} />
              <div>
                <div style={{ color: theme.colors.textPrimary, fontWeight: 700, fontSize: 15 }}>
                  {me.name}{" "}
                  <span style={{ color: theme.colors.pink, fontSize: 12 }}>(you)</span>
                </div>
                <div style={{ color: theme.colors.textMuted, fontSize: 12 }}>Your share</div>
              </div>
            </div>
            <div
              style={{
                fontSize: 22,
                fontWeight: 800,
                color: theme.colors.pink,
                fontFamily: theme.fonts.heading,
              }}
            >
              RM {me.amount.toFixed(2)}
            </div>
          </div>
        </div>
      )}

      {/* Friends */}
      <div
        style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 20 }}
      >
        {friends.map((f, i) => (
          <div
            key={i}
            style={{
              background: paid[f.name]
                ? "rgba(168,230,207,0.07)"
                : theme.colors.bgCard,
              border: `1px solid ${
                paid[f.name]
                  ? "rgba(168,230,207,0.22)"
                  : theme.colors.border
              }`,
              borderRadius: theme.radius.lg,
              padding: theme.spacing.cardPadding,
              transition: "all 0.25s",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: 12,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <Avatar name={f.name} color={f.color} size={40} />
                <div>
                  <div
                    style={{
                      color: theme.colors.textPrimary,
                      fontWeight: 700,
                      fontSize: 15,
                    }}
                  >
                    {f.name}
                  </div>
                  <div
                    style={{
                      color: paid[f.name]
                        ? theme.colors.green
                        : theme.colors.textMuted,
                      fontSize: 12,
                    }}
                  >
                    {paid[f.name] ? "\u2705 Paid" : "\u23F3 Pending"}
                  </div>
                </div>
              </div>
              <div
                style={{
                  fontSize: 22,
                  fontWeight: 800,
                  color: f.color,
                  fontFamily: theme.fonts.heading,
                }}
              >
                RM {f.amount.toFixed(2)}
              </div>
            </div>
            <button
              onClick={() =>
                setPaid((p) => ({ ...p, [f.name]: !p[f.name] }))
              }
              style={{
                width: "100%",
                padding: "11px 0",
                borderRadius: 11,
                border: "none",
                background: paid[f.name]
                  ? "rgba(168,230,207,0.15)"
                  : "rgba(255,255,255,0.06)",
                color: paid[f.name]
                  ? theme.colors.green
                  : "rgba(255,255,255,0.4)",
                fontSize: 13,
                fontWeight: 600,
                cursor: "pointer",
                fontFamily: theme.fonts.body,
              }}
            >
              {paid[f.name] ? "\u2713 Paid" : "Mark Paid"}
            </button>
          </div>
        ))}
      </div>

      {/* Generate link */}
      {!billLink ? (
        <PrimaryButton onClick={generateLink} disabled={generating}>
          {generating ? "Generating..." : "\u{1F517} Generate Bill Link"}
        </PrimaryButton>
      ) : (
        <div style={{ marginBottom: 20 }}>
          <div
            style={{
              fontSize: 11,
              color: theme.colors.textMuted,
              fontWeight: 700,
              letterSpacing: 2,
              textTransform: "uppercase",
              marginBottom: 8,
            }}
          >
            Bill Link
          </div>
          <input
            readOnly
            value={billLink}
            style={{
              width: "100%",
              padding: "12px 14px",
              borderRadius: 12,
              border: `1px solid ${theme.colors.borderActive}`,
              background: "rgba(78,205,196,0.06)",
              color: theme.colors.teal,
              fontSize: 13,
              outline: "none",
              fontFamily: theme.fonts.body,
              boxSizing: "border-box",
              marginBottom: 10,
            }}
            onFocus={(e) => e.target.select()}
          />
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <button
              onClick={handleCopyLink}
              style={{
                flex: 1,
                padding: "12px 0",
                borderRadius: 12,
                border: "none",
                background: "rgba(78,205,196,0.13)",
                color: theme.colors.teal,
                fontSize: 13,
                fontWeight: 700,
                cursor: "pointer",
                fontFamily: theme.fonts.body,
              }}
            >
              {copied === "link" ? "\u2713 Copied!" : "Copy Link"}
            </button>
            <button
              onClick={handleCopyMessage}
              style={{
                flex: 1,
                padding: "12px 0",
                borderRadius: 12,
                border: "none",
                background: "rgba(78,205,196,0.13)",
                color: theme.colors.teal,
                fontSize: 13,
                fontWeight: 700,
                cursor: "pointer",
                fontFamily: theme.fonts.body,
              }}
            >
              {copied === "msg" ? "\u2713 Copied!" : "Copy Message"}
            </button>
            {shareSupported && (
              <button
                onClick={handleShare}
                style={{
                  flex: 1,
                  padding: "12px 0",
                  borderRadius: 12,
                  border: "none",
                  background: `linear-gradient(135deg, ${theme.colors.teal}, ${theme.colors.tealDark})`,
                  color: theme.colors.bg,
                  fontSize: 13,
                  fontWeight: 700,
                  cursor: "pointer",
                  fontFamily: theme.fonts.heading,
                }}
              >
                &#x2B06;&#xFE0F; Share
              </button>
            )}
          </div>
        </div>
      )}

      <button
        onClick={handleReset}
        style={{
          width: "100%",
          padding: 14,
          borderRadius: theme.radius.md,
          border: `1.5px solid rgba(255,255,255,0.09)`,
          background: "transparent",
          color: "rgba(255,255,255,0.4)",
          fontSize: 14,
          cursor: "pointer",
          fontFamily: theme.fonts.body,
          marginTop: billLink ? 0 : 14,
        }}
      >
        &#x1F504; Split another bill
      </button>
    </div>
  )
}
