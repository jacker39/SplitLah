"use client"

import { useState, useRef } from "react"
import { useRouter } from "next/navigation"
import { theme } from "@/lib/theme"
import { useSplitStore } from "@/lib/split-store"
import { BackButton } from "@/components/ui/BackButton"
import { StepLabel } from "@/components/ui/StepLabel"
import { PrimaryButton } from "@/components/ui/PrimaryButton"

const DEMO_ITEMS = [
  { id: 1, name: "Nasi Lemak Ayam", price: 12.0 },
  { id: 2, name: "Teh Tarik", price: 2.5 },
  { id: 3, name: "Char Kuey Teow", price: 10.0 },
  { id: 4, name: "Roti Canai + Dhal", price: 3.5 },
  { id: 5, name: "Milo Ais", price: 2.5 },
  { id: 6, name: "Ayam Goreng", price: 8.0 },
]

export default function ReceiptPage() {
  const router = useRouter()
  const setItems = useSplitStore((s) => s.setItems)
  const [mode, setMode] = useState<"choose" | "ocr" | "manual">("choose")
  const [loading, setLoading] = useState(false)
  const [ocrItems, setOcrItems] = useState<{ id: number; name: string; price: number }[] | null>(null)
  const [imageData, setImageData] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [manualItems, setManualItems] = useState([{ id: 1, name: "", price: "" }])
  const fileRef = useRef<HTMLInputElement>(null)

  const proceed = (items: { id: number; name: string; price: number }[]) => {
    setItems(items)
    router.push("/split/assign")
  }

  const compressImage = (file: File, maxWidth: number = 1200): Promise<{ base64: string; mediaType: string }> => {
    return new Promise((resolve, reject) => {
      const img = new Image()
      img.onload = () => {
        const canvas = document.createElement("canvas")
        const scale = Math.min(1, maxWidth / img.width)
        canvas.width = img.width * scale
        canvas.height = img.height * scale
        const ctx = canvas.getContext("2d")!
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
        const dataUrl = canvas.toDataURL("image/jpeg", 0.8)
        const base64 = dataUrl.split(",")[1]
        resolve({ base64, mediaType: "image/jpeg" })
      }
      img.onerror = reject
      img.src = URL.createObjectURL(file)
    })
  }

  const processImage = async (file: File) => {
    setLoading(true)
    setError(null)
    try {
      // Compress image to reduce size for API call
      const { base64, mediaType } = await compressImage(file)
      console.log("[OCR client] Compressed image size:", Math.round(base64.length / 1024), "KB")
      setImageData(`data:${mediaType};base64,${base64}`)
      const resp = await fetch("/api/ocr", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageBase64: base64, mediaType }),
      })
      console.log("[OCR client] Response status:", resp.status)
      const data = await resp.json()
      console.log("[OCR client] Response data:", data)
      if (data.error) {
        setError(data.error)
      } else if (data.items?.length > 0) {
        setOcrItems(data.items.map((item: { name: string; price: number }, i: number) => ({ ...item, id: i + 1 })))
      } else {
        setError("No items found. Try again or enter manually.")
      }
    } catch (err) {
      console.error("[OCR client] Error:", err)
      setError("Couldn't read receipt. Try again or enter manually.")
    }
    setLoading(false)
  }

  const addManualItem = () =>
    setManualItems((prev) => [...prev, { id: Date.now(), name: "", price: "" }])
  const updateManualItem = (id: number, field: string, val: string) =>
    setManualItems((prev) =>
      prev.map((i) => (i.id === id ? { ...i, [field]: val } : i))
    )
  const removeManualItem = (id: number) =>
    setManualItems((prev) => prev.filter((i) => i.id !== id))
  const validManualItems = manualItems
    .filter((i) => i.name.trim() && parseFloat(i.price) > 0)
    .map((i) => ({ ...i, price: parseFloat(i.price) }))

  // Choose mode
  if (mode === "choose")
    return (
      <div style={{ padding: `20px ${theme.spacing.pagePadding} 48px` }}>
        <BackButton onClick={() => router.push("/split/setup")} />
        <StepLabel step="receipt" text="Step 2" />
        <div
          style={{
            fontFamily: theme.fonts.heading,
            fontWeight: 800,
            fontSize: 26,
            color: theme.colors.textPrimary,
            marginBottom: 8,
          }}
        >
          Add your items
        </div>
        <div
          style={{
            fontSize: 13,
            color: theme.colors.textMuted,
            marginBottom: 32,
          }}
        >
          How do you want to add the bill?
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <button
            onClick={() => setMode("ocr")}
            style={{
              padding: "22px 20px",
              borderRadius: theme.radius.xl,
              border: `1.5px solid rgba(255,230,109,0.25)`,
              background: "rgba(255,230,109,0.05)",
              cursor: "pointer",
              textAlign: "left",
              fontFamily: theme.fonts.body,
            }}
          >
            <div style={{ fontSize: 32, marginBottom: 8 }}>&#128248;</div>
            <div
              style={{
                color: theme.colors.yellow,
                fontWeight: 700,
                fontSize: 16,
                marginBottom: 4,
              }}
            >
              Snap receipt
            </div>
            <div style={{ color: theme.colors.textMuted, fontSize: 13 }}>
              AI reads and extracts items automatically
            </div>
          </button>

          <button
            onClick={() => setMode("manual")}
            style={{
              padding: "22px 20px",
              borderRadius: theme.radius.xl,
              border: `1.5px solid rgba(78,205,196,0.25)`,
              background: "rgba(78,205,196,0.05)",
              cursor: "pointer",
              textAlign: "left",
              fontFamily: theme.fonts.body,
            }}
          >
            <div style={{ fontSize: 32, marginBottom: 8 }}>&#9999;&#65039;</div>
            <div
              style={{
                color: theme.colors.teal,
                fontWeight: 700,
                fontSize: 16,
                marginBottom: 4,
              }}
            >
              Enter manually
            </div>
            <div style={{ color: theme.colors.textMuted, fontSize: 13 }}>
              Type in your items and prices
            </div>
          </button>

          <button
            onClick={() => proceed(DEMO_ITEMS)}
            style={{
              padding: "14px 20px",
              borderRadius: theme.radius.md,
              border: "1.5px dashed rgba(255,255,255,0.1)",
              background: "transparent",
              cursor: "pointer",
              textAlign: "left",
              fontFamily: theme.fonts.body,
              color: "rgba(255,255,255,0.4)",
              fontSize: 14,
            }}
          >
            &#127836; Use demo receipt
          </button>
        </div>
      </div>
    )

  // OCR mode
  if (mode === "ocr")
    return (
      <div style={{ padding: `20px ${theme.spacing.pagePadding} 48px` }}>
        <BackButton
          onClick={() => {
            setMode("choose")
            setOcrItems(null)
            setImageData(null)
            setError(null)
          }}
        />
        <StepLabel step="receipt" text="Step 2 — Snap" />
        <div
          style={{
            fontFamily: theme.fonts.heading,
            fontWeight: 800,
            fontSize: 26,
            color: theme.colors.textPrimary,
            marginBottom: 24,
          }}
        >
          Snap your receipt
        </div>

        {!ocrItems ? (
          <>
            <div
              onClick={() => !loading && fileRef.current?.click()}
              style={{
                border: "2px dashed rgba(255,230,109,0.3)",
                borderRadius: 20,
                padding: "52px 24px",
                textAlign: "center",
                cursor: loading ? "default" : "pointer",
                background: "rgba(255,230,109,0.03)",
                marginBottom: 14,
              }}
            >
              {loading ? (
                <>
                  <div style={{ fontSize: 40, marginBottom: 10 }}>&#128269;</div>
                  <div
                    style={{
                      color: theme.colors.yellow,
                      fontWeight: 600,
                      fontSize: 15,
                    }}
                  >
                    Reading receipt...
                  </div>
                </>
              ) : imageData ? (
                <>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={imageData}
                    alt="Receipt"
                    style={{
                      maxHeight: 180,
                      maxWidth: "100%",
                      borderRadius: 12,
                      marginBottom: 10,
                    }}
                  />
                  <div style={{ color: theme.colors.textMuted, fontSize: 13 }}>
                    Processing...
                  </div>
                </>
              ) : (
                <>
                  <div style={{ fontSize: 52, marginBottom: 10 }}>&#128248;</div>
                  <div
                    style={{
                      color: theme.colors.yellow,
                      fontWeight: 700,
                      fontSize: 16,
                      marginBottom: 4,
                    }}
                  >
                    Tap to snap / upload
                  </div>
                  <div style={{ color: theme.colors.textMuted, fontSize: 13 }}>
                    Camera or gallery
                  </div>
                </>
              )}
            </div>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              capture="environment"
              style={{ display: "none" }}
              onChange={(e) =>
                e.target.files?.[0] && processImage(e.target.files[0])
              }
            />
            {error && (
              <div
                style={{
                  color: theme.colors.red,
                  fontSize: 13,
                  textAlign: "center",
                  marginBottom: 10,
                }}
              >
                {error}
              </div>
            )}
          </>
        ) : (
          <>
            <div
              style={{
                background: theme.colors.bgCard,
                borderRadius: theme.radius.lg,
                padding: 4,
                marginBottom: 18,
              }}
            >
              {ocrItems.map((item, i) => (
                <div
                  key={item.id}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    padding: "12px 14px",
                    borderBottom:
                      i < ocrItems.length - 1
                        ? `1px solid ${theme.colors.border}`
                        : "none",
                  }}
                >
                  <span style={{ color: theme.colors.textPrimary, fontSize: 14 }}>
                    {item.name}
                  </span>
                  <span
                    style={{
                      color: theme.colors.teal,
                      fontWeight: 700,
                      fontSize: 14,
                      fontFamily: theme.fonts.heading,
                    }}
                  >
                    RM {item.price.toFixed(2)}
                  </span>
                </div>
              ))}
            </div>
            <div style={{ display: "flex", gap: 10 }}>
              <button
                onClick={() => {
                  setOcrItems(null)
                  setImageData(null)
                }}
                style={{
                  flex: 1,
                  padding: 14,
                  borderRadius: theme.radius.md,
                  border: `1.5px solid ${theme.colors.border}`,
                  background: "transparent",
                  color: theme.colors.textSecondary,
                  fontSize: 14,
                  cursor: "pointer",
                  fontFamily: theme.fonts.body,
                }}
              >
                Retake
              </button>
              <PrimaryButton
                onClick={() => proceed(ocrItems)}
                variant="accent"
                style={{ flex: 2, padding: 14 }}
              >
                Assign Items &rarr;
              </PrimaryButton>
            </div>
          </>
        )}
      </div>
    )

  // Manual mode
  return (
    <div style={{ padding: `20px ${theme.spacing.pagePadding} 48px` }}>
      <BackButton onClick={() => setMode("choose")} />
      <StepLabel step="setup" text="Step 2 — Manual" />
      <div
        style={{
          fontFamily: theme.fonts.heading,
          fontWeight: 800,
          fontSize: 26,
          color: theme.colors.textPrimary,
          marginBottom: 24,
        }}
      >
        Enter your items
      </div>

      <div
        style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 14 }}
      >
        {manualItems.map((item) => (
          <div
            key={item.id}
            style={{ display: "flex", gap: 8, alignItems: "center" }}
          >
            <input
              value={item.name}
              onChange={(e) => updateManualItem(item.id, "name", e.target.value)}
              placeholder="Item name"
              style={{
                flex: 2,
                padding: "13px 14px",
                borderRadius: 12,
                border: `1.5px solid ${theme.colors.border}`,
                background: theme.colors.bgCard,
                color: theme.colors.textPrimary,
                fontSize: 14,
                outline: "none",
                fontFamily: theme.fonts.body,
              }}
            />
            <div style={{ position: "relative", flex: 1 }}>
              <span
                style={{
                  position: "absolute",
                  left: 10,
                  top: "50%",
                  transform: "translateY(-50%)",
                  color: theme.colors.textMuted,
                  fontSize: 13,
                }}
              >
                RM
              </span>
              <input
                type="number"
                value={item.price}
                onChange={(e) =>
                  updateManualItem(item.id, "price", e.target.value)
                }
                placeholder="0.00"
                style={{
                  width: "100%",
                  padding: "13px 12px 13px 28px",
                  borderRadius: 12,
                  border: `1.5px solid ${theme.colors.border}`,
                  background: theme.colors.bgCard,
                  color: theme.colors.textPrimary,
                  fontSize: 14,
                  outline: "none",
                  fontFamily: theme.fonts.body,
                  boxSizing: "border-box",
                }}
              />
            </div>
            {manualItems.length > 1 && (
              <button
                onClick={() => removeManualItem(item.id)}
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: theme.radius.sm,
                  border: "none",
                  background: "rgba(255,107,107,0.12)",
                  color: theme.colors.red,
                  fontSize: 16,
                  cursor: "pointer",
                  flexShrink: 0,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                &times;
              </button>
            )}
          </div>
        ))}
      </div>

      <button
        onClick={addManualItem}
        style={{
          width: "100%",
          padding: 12,
          borderRadius: 12,
          border: "1.5px dashed rgba(255,255,255,0.12)",
          background: "transparent",
          color: "rgba(255,255,255,0.4)",
          fontSize: 14,
          cursor: "pointer",
          fontFamily: theme.fonts.body,
          marginBottom: 20,
        }}
      >
        + Add item
      </button>

      {validManualItems.length > 0 && (
        <div
          style={{
            background: theme.colors.bgCard,
            borderRadius: 12,
            padding: theme.spacing.cardPadding,
            marginBottom: 16,
            display: "flex",
            justifyContent: "space-between",
          }}
        >
          <span style={{ color: theme.colors.textSecondary, fontSize: 14 }}>
            Subtotal
          </span>
          <span
            style={{
              color: theme.colors.teal,
              fontWeight: 700,
              fontFamily: theme.fonts.heading,
            }}
          >
            RM {validManualItems.reduce((s, i) => s + i.price, 0).toFixed(2)}
          </span>
        </div>
      )}

      <PrimaryButton
        onClick={() => proceed(validManualItems)}
        disabled={validManualItems.length === 0}
      >
        Assign Items &rarr;
      </PrimaryButton>
    </div>
  )
}
