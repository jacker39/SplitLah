"use client"

import { useState, useEffect } from "react"
import { useParams } from "next/navigation"
import { theme } from "@/lib/theme"
import { PageShell } from "@/components/ui/PageShell"
import { Avatar } from "@/components/ui/Avatar"
import { BackButton } from "@/components/ui/BackButton"
import { PrimaryButton } from "@/components/ui/PrimaryButton"
import { DetailRow } from "@/components/ui/DetailRow"
import type { Bill, Person, AssignedItem } from "@/lib/types"

export default function BillPage() {
  const params = useParams()
  const id = params.id as string
  const [bill, setBill] = useState<Bill | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [step, setStep] = useState<"pick" | "verify" | "total" | "pay">("pick")
  const [selectedPerson, setSelectedPerson] = useState<Person | null>(null)
  const [editedItems, setEditedItems] = useState<AssignedItem[]>([])
  const [showDispute, setShowDispute] = useState(false)
  const [dispute, setDispute] = useState("")
  const [saveMsg, setSaveMsg] = useState("")

  useEffect(() => {
    fetch(`/api/bills/${id}`)
      .then((r) => {
        if (!r.ok) throw new Error("Not found")
        return r.json()
      })
      .then((data) => {
        setBill(data)
        setLoading(false)
      })
      .catch(() => {
        setError(true)
        setLoading(false)
      })
  }, [id])

  if (loading) {
    return (
      <PageShell>
        <div
          style={{
            padding: `28px ${theme.spacing.pagePadding} 60px`,
            textAlign: "center",
          }}
        >
          <div style={{ fontSize: 40, marginBottom: 16 }}>&#x1F9FE;</div>
          <div
            style={{
              color: theme.colors.textMuted,
              fontSize: 15,
              fontFamily: theme.fonts.body,
            }}
          >
            Loading bill...
          </div>
        </div>
      </PageShell>
    )
  }

  if (error || !bill) {
    return (
      <PageShell>
        <div
          style={{
            padding: `28px ${theme.spacing.pagePadding} 60px`,
            textAlign: "center",
          }}
        >
          <div style={{ fontSize: 48, marginBottom: 16 }}>&#128533;</div>
          <div
            style={{
              fontFamily: theme.fonts.heading,
              fontWeight: 800,
              fontSize: 22,
              color: theme.colors.textPrimary,
              marginBottom: 8,
            }}
          >
            Bill not found
          </div>
          <div
            style={{
              color: theme.colors.textMuted,
              fontSize: 14,
              marginBottom: 24,
            }}
          >
            This link may have expired or is invalid.
          </div>
          <PrimaryButton onClick={() => (window.location.href = "/")}>
            Go to SplitLah
          </PrimaryButton>
        </div>
      </PageShell>
    )
  }

  const { payerName, billDate, acctName, acctNumber, qrImage, results } = bill
  const friends = results.filter((r) => !r.isMe)
  const myTotal = editedItems.reduce((s, i) => s + i.price, 0)

  const pickPerson = (person: Person) => {
    setSelectedPerson(person)
    setEditedItems(JSON.parse(JSON.stringify(person.items)))
    setStep("verify")
  }

  const saveQR = () => {
    if (!qrImage) return
    const a = document.createElement("a")
    a.href = qrImage
    a.download = "duitnow-qr.png"
    a.click()
    setSaveMsg("Saved! Open it in your gallery to scan in T&G \u{1F4F1}")
    setTimeout(() => setSaveMsg(""), 4000)
  }

  const openTNG = () => {
    window.location.href = "tngd://"
    setTimeout(() => {
      window.location.href =
        "https://apps.apple.com/my/app/touch-n-go-ewallet/id1344048060"
    }, 1500)
  }

  // Pick name
  if (step === "pick") {
    return (
      <PageShell>
        <div style={{ padding: `28px ${theme.spacing.pagePadding} 60px` }}>
          <div style={{ textAlign: "center", marginBottom: 36 }}>
            <div
              style={{
                fontSize: 11,
                color: theme.colors.textMuted,
                letterSpacing: 2,
                textTransform: "uppercase",
                marginBottom: 16,
              }}
            >
              SplitLah &#x1F9FE;
            </div>
            <div
              style={{
                fontFamily: theme.fonts.heading,
                fontWeight: 800,
                fontSize: 26,
                color: theme.colors.textPrimary,
                marginBottom: 6,
              }}
            >
              {payerName} is splitting a bill
            </div>
            <div style={{ fontSize: 13, color: theme.colors.textMuted }}>
              {billDate || ""}
            </div>

            <div
              style={{
                marginTop: 20,
                background: theme.colors.bgCard,
                borderRadius: theme.radius.md,
                padding: "14px 20px",
                display: "inline-block",
              }}
            >
              <div style={{ fontSize: 12, color: theme.colors.textMuted, marginBottom: 4 }}>
                Total bill
              </div>
              <div
                style={{
                  fontFamily: theme.fonts.heading,
                  fontWeight: 800,
                  fontSize: 24,
                  color: theme.colors.teal,
                }}
              >
                RM {results.reduce((s, r) => s + r.amount, 0).toFixed(2)}
              </div>
            </div>
          </div>

          <span
            style={{
              fontSize: 11,
              fontWeight: 700,
              color: theme.colors.textMuted,
              letterSpacing: 2.5,
              textTransform: "uppercase",
              marginBottom: 10,
              display: "block",
            }}
          >
            Who are you?
          </span>

          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {friends.map((f, i) => (
              <button
                key={i}
                onClick={() => pickPerson(f)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 14,
                  padding: "16px 18px",
                  borderRadius: theme.radius.lg,
                  border: `1.5px solid ${theme.colors.border}`,
                  background: theme.colors.bgCard,
                  cursor: "pointer",
                  fontFamily: theme.fonts.body,
                  width: "100%",
                  textAlign: "left",
                }}
              >
                <Avatar name={f.name} color={f.color} size={46} />
                <div style={{ flex: 1 }}>
                  <div
                    style={{
                      color: theme.colors.textPrimary,
                      fontWeight: 700,
                      fontSize: 16,
                    }}
                  >
                    {f.name}
                  </div>
                  <div
                    style={{
                      color: theme.colors.textMuted,
                      fontSize: 13,
                      marginTop: 2,
                    }}
                  >
                    {(f.items || []).length} item
                    {(f.items || []).length !== 1 ? "s" : ""} &middot; RM{" "}
                    {f.amount.toFixed(2)}
                  </div>
                </div>
                <div style={{ color: theme.colors.textDisabled, fontSize: 20 }}>
                  &rsaquo;
                </div>
              </button>
            ))}
          </div>

          <div
            style={{
              marginTop: 28,
              textAlign: "center",
              fontSize: 11,
              color: "rgba(255,255,255,0.18)",
              letterSpacing: 0.5,
            }}
          >
            Powered by SplitLah &middot; Made for Malaysians &#x1F1F2;&#x1F1FE;
          </div>
        </div>
      </PageShell>
    )
  }

  // Verify items
  if (step === "verify" && selectedPerson) {
    return (
      <PageShell>
        <div style={{ padding: `28px ${theme.spacing.pagePadding} 60px` }}>
          <BackButton onClick={() => setStep("pick")} />

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              marginBottom: 28,
            }}
          >
            <Avatar name={selectedPerson.name} color={selectedPerson.color} size={50} />
            <div>
              <div
                style={{
                  fontFamily: theme.fonts.heading,
                  fontWeight: 800,
                  fontSize: 22,
                  color: theme.colors.textPrimary,
                }}
              >
                Hi, {selectedPerson.name}!
              </div>
              <div
                style={{
                  fontSize: 13,
                  color: theme.colors.textMuted,
                  marginTop: 3,
                }}
              >
                Check your items below
              </div>
            </div>
          </div>

          <span
            style={{
              fontSize: 11,
              fontWeight: 700,
              color: theme.colors.textMuted,
              letterSpacing: 2.5,
              textTransform: "uppercase",
              marginBottom: 10,
              display: "block",
            }}
          >
            Your items &mdash; tap &times; to dispute
          </span>

          <div
            style={{
              background: "rgba(255,255,255,0.04)",
              borderRadius: theme.radius.lg,
              marginBottom: 14,
              overflow: "hidden",
            }}
          >
            {editedItems.length === 0 ? (
              <div
                style={{
                  padding: 24,
                  textAlign: "center",
                  color: theme.colors.textMuted,
                  fontSize: 14,
                }}
              >
                All items removed
              </div>
            ) : (
              editedItems.map((item, i) => (
                <div
                  key={item.id}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "13px 16px",
                    borderBottom:
                      i < editedItems.length - 1
                        ? `1px solid ${theme.colors.border}`
                        : "none",
                  }}
                >
                  <div style={{ flex: 1 }}>
                    <div style={{ color: theme.colors.textPrimary, fontSize: 14 }}>
                      {item.name}
                    </div>
                    {item.shared > 1 && (
                      <div
                        style={{
                          fontSize: 11,
                          color: theme.colors.textMuted,
                          marginTop: 2,
                        }}
                      >
                        Shared &divide; {item.shared} &rarr; RM {item.price.toFixed(2)} each
                      </div>
                    )}
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <span
                      style={{
                        color: theme.colors.green,
                        fontWeight: 700,
                        fontFamily: theme.fonts.heading,
                      }}
                    >
                      RM {item.price.toFixed(2)}
                    </span>
                    <button
                      onClick={() =>
                        setEditedItems((prev) =>
                          prev.filter((x) => x.id !== item.id)
                        )
                      }
                      style={{
                        width: 26,
                        height: 26,
                        borderRadius: "50%",
                        border: "none",
                        background: "rgba(255,107,107,0.15)",
                        color: theme.colors.red,
                        fontSize: 14,
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      &times;
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Dispute */}
          {showDispute ? (
            <div style={{ marginBottom: 14 }}>
              <textarea
                value={dispute}
                onChange={(e) => setDispute(e.target.value)}
                placeholder={`Describe the issue to ${payerName}...`}
                rows={3}
                style={{
                  width: "100%",
                  padding: 14,
                  borderRadius: theme.radius.md,
                  border: "1.5px solid rgba(255,107,107,0.3)",
                  background: "rgba(255,107,107,0.06)",
                  color: theme.colors.textPrimary,
                  fontSize: 14,
                  resize: "none",
                  outline: "none",
                  fontFamily: theme.fonts.body,
                  boxSizing: "border-box",
                }}
              />
              <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
                <button
                  onClick={() => setShowDispute(false)}
                  style={{
                    flex: 1,
                    padding: 11,
                    borderRadius: 12,
                    border: `1px solid ${theme.colors.border}`,
                    background: "transparent",
                    color: theme.colors.textSecondary,
                    fontSize: 13,
                    cursor: "pointer",
                    fontFamily: theme.fonts.body,
                  }}
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    alert(`Show this to ${payerName}:\n"${dispute}"`)
                    setShowDispute(false)
                  }}
                  style={{
                    flex: 2,
                    padding: 11,
                    borderRadius: 12,
                    border: "none",
                    background: "rgba(255,107,107,0.2)",
                    color: theme.colors.red,
                    fontSize: 13,
                    fontWeight: 600,
                    cursor: "pointer",
                    fontFamily: theme.fonts.body,
                  }}
                >
                  Flag dispute
                </button>
              </div>
            </div>
          ) : (
            <button
              onClick={() => setShowDispute(true)}
              style={{
                width: "100%",
                padding: 12,
                borderRadius: 12,
                border: "1.5px dashed rgba(255,107,107,0.22)",
                background: "transparent",
                color: "rgba(255,107,107,0.55)",
                fontSize: 13,
                cursor: "pointer",
                marginBottom: 14,
                fontFamily: theme.fonts.body,
              }}
            >
              &#x26A0;&#xFE0F; Something&apos;s wrong with my items
            </button>
          )}

          <div
            style={{
              background: theme.colors.bgCard,
              borderRadius: theme.radius.md,
              padding: theme.spacing.cardPadding,
              marginBottom: 20,
              display: "flex",
              justifyContent: "space-between",
            }}
          >
            <span style={{ color: theme.colors.textSecondary, fontSize: 15 }}>
              Your total
            </span>
            <span
              style={{
                color: theme.colors.textPrimary,
                fontWeight: 800,
                fontSize: 18,
                fontFamily: theme.fonts.heading,
              }}
            >
              RM {myTotal.toFixed(2)}
            </span>
          </div>

          <PrimaryButton
            onClick={() => setStep("total")}
            disabled={editedItems.length === 0}
          >
            Looks right &rarr; Proceed to Pay
          </PrimaryButton>
        </div>
      </PageShell>
    )
  }

  // Total
  if (step === "total") {
    return (
      <PageShell>
        <div style={{ padding: `28px ${theme.spacing.pagePadding} 60px` }}>
          <BackButton onClick={() => setStep("verify")} />

          <div style={{ textAlign: "center", padding: "8px 0 32px" }}>
            <div
              style={{
                fontSize: 13,
                color: "rgba(255,255,255,0.4)",
                marginBottom: 10,
              }}
            >
              You owe {payerName}
            </div>
            <div
              style={{
                fontFamily: theme.fonts.heading,
                fontWeight: 800,
                fontSize: 72,
                color: theme.colors.teal,
                letterSpacing: -3,
                lineHeight: 1,
              }}
            >
              RM {myTotal.toFixed(2)}
            </div>
          </div>

          <div
            style={{
              background: "rgba(255,255,255,0.04)",
              borderRadius: theme.radius.lg,
              padding: theme.spacing.cardPadding,
              marginBottom: 28,
            }}
          >
            {editedItems.map((item, i) => (
              <div
                key={item.id}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  padding: "8px 0",
                  borderBottom:
                    i < editedItems.length - 1
                      ? `1px solid ${theme.colors.border}`
                      : "none",
                }}
              >
                <span style={{ color: theme.colors.textSecondary, fontSize: 14 }}>
                  {item.name}
                </span>
                <span
                  style={{
                    color: theme.colors.textPrimary,
                    fontWeight: 600,
                    fontSize: 14,
                    fontFamily: theme.fonts.heading,
                  }}
                >
                  RM {item.price.toFixed(2)}
                </span>
              </div>
            ))}
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                paddingTop: 12,
                marginTop: 4,
                borderTop: "1px solid rgba(255,255,255,0.1)",
              }}
            >
              <span style={{ color: theme.colors.textPrimary, fontWeight: 700 }}>
                Total
              </span>
              <span
                style={{
                  color: theme.colors.teal,
                  fontWeight: 800,
                  fontFamily: theme.fonts.heading,
                }}
              >
                RM {myTotal.toFixed(2)}
              </span>
            </div>
          </div>

          <PrimaryButton
            onClick={() => setStep("pay")}
            style={{
              padding: "18px 0",
              fontSize: 17,
              borderRadius: theme.radius.xl,
              boxShadow: "0 8px 32px rgba(78,205,196,0.3)",
            }}
          >
            Pay RM {myTotal.toFixed(2)} &rarr;
          </PrimaryButton>
          <div
            style={{
              textAlign: "center",
              marginTop: 10,
              fontSize: 12,
              color: theme.colors.textDisabled,
            }}
          >
            via DuitNow / Touch &amp; Go
          </div>
        </div>
      </PageShell>
    )
  }

  // Pay
  if (step === "pay") {
    return (
      <PageShell>
        <div style={{ padding: `28px ${theme.spacing.pagePadding} 60px` }}>
          <BackButton onClick={() => setStep("total")} />

          <div
            style={{
              fontSize: 11,
              fontWeight: 700,
              color: theme.colors.teal,
              letterSpacing: 2.5,
              textTransform: "uppercase",
              marginBottom: 6,
            }}
          >
            Pay via DuitNow
          </div>
          <div
            style={{
              fontFamily: theme.fonts.heading,
              fontWeight: 800,
              fontSize: 22,
              color: theme.colors.textPrimary,
              marginBottom: 22,
            }}
          >
            Transfer RM {myTotal.toFixed(2)} to {payerName}
          </div>

          {/* QR */}
          {qrImage ? (
            <div
              style={{
                background: "#fff",
                borderRadius: 20,
                padding: 24,
                textAlign: "center",
                marginBottom: 18,
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={qrImage}
                alt="DuitNow QR"
                style={{ width: "100%", maxWidth: 240, borderRadius: 12 }}
              />
              <div
                style={{
                  color: theme.colors.bg,
                  fontWeight: 800,
                  fontSize: 16,
                  marginTop: 14,
                  fontFamily: theme.fonts.heading,
                }}
              >
                {acctName || payerName}
              </div>
              <div style={{ color: "#666", fontSize: 13, marginTop: 2 }}>
                DuitNow QR &middot; {acctNumber}
              </div>
            </div>
          ) : (
            <div
              style={{
                background: "rgba(255,255,255,0.04)",
                border: "2px dashed rgba(255,255,255,0.1)",
                borderRadius: 20,
                padding: "36px 24px",
                textAlign: "center",
                marginBottom: 18,
              }}
            >
              <div style={{ fontSize: 36, marginBottom: 8 }}>&#x1F532;</div>
              <div style={{ color: theme.colors.textMuted, fontSize: 14 }}>
                QR not uploaded by {payerName} yet
              </div>
            </div>
          )}

          {/* Account details */}
          <div
            style={{
              background: theme.colors.bgCard,
              borderRadius: theme.radius.lg,
              padding: theme.spacing.cardPadding,
              marginBottom: 16,
            }}
          >
            <div
              style={{
                fontSize: 11,
                color: theme.colors.textMuted,
                fontWeight: 700,
                letterSpacing: 2,
                textTransform: "uppercase",
                marginBottom: 12,
              }}
            >
              Account Details
            </div>
            <DetailRow label="Name" value={acctName || payerName} />
            <DetailRow
              label="Phone / DuitNow ID"
              value={acctNumber || "Not provided"}
            />
            <DetailRow label="Amount" value={`RM ${myTotal.toFixed(2)}`} />
            <DetailRow
              label="Reference"
              value={`SplitLah \u2013 ${payerName}`}
            />
          </div>

          {qrImage && (
            <>
              <PrimaryButton onClick={saveQR} style={{ marginBottom: 10 }}>
                &#x1F4BE; Save QR to Gallery
              </PrimaryButton>
              <button
                onClick={openTNG}
                style={{
                  width: "100%",
                  padding: 15,
                  borderRadius: theme.radius.lg,
                  border: "none",
                  background: `linear-gradient(135deg, ${theme.colors.blue}, ${theme.colors.blueDark})`,
                  color: theme.colors.textPrimary,
                  fontSize: 15,
                  fontWeight: 700,
                  cursor: "pointer",
                  fontFamily: theme.fonts.heading,
                  marginBottom: 12,
                }}
              >
                &#x1F499; Open Touch &apos;n Go App
              </button>
            </>
          )}

          {saveMsg && (
            <div
              style={{
                background: "rgba(168,230,207,0.12)",
                border: "1px solid rgba(168,230,207,0.25)",
                borderRadius: 12,
                padding: "12px 16px",
                textAlign: "center",
                color: theme.colors.green,
                fontSize: 13,
                marginBottom: 10,
              }}
            >
              {saveMsg}
            </div>
          )}

          <div
            style={{
              textAlign: "center",
              fontSize: 12,
              color: theme.colors.textDisabled,
              lineHeight: 1.8,
              marginTop: 6,
            }}
          >
            In T&amp;G: tap Scan &rarr; tap photo icon (bottom left)
            <br />
            &rarr; select saved QR &rarr; confirm RM {myTotal.toFixed(2)}
          </div>
        </div>
      </PageShell>
    )
  }

  return null
}
