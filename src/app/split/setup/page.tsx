"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { theme } from "@/lib/theme"
import { useSplitStore } from "@/lib/split-store"
import { Avatar } from "@/components/ui/Avatar"
import { BackButton } from "@/components/ui/BackButton"
import { StepLabel } from "@/components/ui/StepLabel"
import { PrimaryButton } from "@/components/ui/PrimaryButton"
import type { Person } from "@/lib/types"

const KNOWN_NAMES_KEY = "splitlah_known_names"

function loadKnownNames(): string[] {
  try {
    return JSON.parse(localStorage.getItem(KNOWN_NAMES_KEY) || "[]")
  } catch {
    return []
  }
}

export default function SetupPage() {
  const router = useRouter()
  const setPeople = useSplitStore((s) => s.setPeople)
  const [myName, setMyName] = useState("")
  const [friends, setFriends] = useState([""])
  const [knownNames, setKnownNames] = useState<string[]>([])
  const [focusedField, setFocusedField] = useState<string | null>(null)
  const [contactsSupported, setContactsSupported] = useState(false)

  useEffect(() => {
    setKnownNames(loadKnownNames())
    setContactsSupported(
      "contacts" in navigator && "ContactsManager" in window
    )
  }, [])

  const canProceed = myName.trim() && friends.some((f) => f.trim())

  const getSuggestions = (query: string) => {
    if (!query.trim()) return []
    const q = query.toLowerCase()
    return knownNames
      .filter((n) => n.toLowerCase().includes(q))
      .slice(0, 4)
  }

  const pickContact = async (index: number) => {
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const contacts = await (navigator as any).contacts.select(["name"], {
        multiple: false,
      })
      if (contacts?.length > 0 && contacts[0].name?.length > 0) {
        const nf = [...friends]
        nf[index] = contacts[0].name[0]
        setFriends(nf)
      }
    } catch {
      // user dismissed picker
    }
  }

  const proceed = () => {
    const people: Person[] = [
      {
        name: myName.trim(),
        color: theme.colors.personColors[0],
        isMe: true,
        amount: 0,
        items: [],
      },
      ...friends
        .filter((f) => f.trim())
        .map((f, i) => ({
          name: f.trim(),
          color: theme.colors.personColors[(i + 1) % theme.colors.personColors.length],
          isMe: false,
          amount: 0,
          items: [],
        })),
    ]
    setPeople(people)
    router.push("/split/receipt")
  }

  return (
    <div style={{ padding: `20px ${theme.spacing.pagePadding} 48px` }}>
      <BackButton onClick={() => router.push("/")} />
      <StepLabel step="setup" text="Step 1" />
      <div
        style={{
          fontFamily: theme.fonts.heading,
          fontWeight: 800,
          fontSize: 26,
          color: theme.colors.textPrimary,
          marginBottom: 28,
        }}
      >
        Who&apos;s eating?
      </div>

      {/* Your name */}
      <div style={{ marginBottom: 18 }}>
        <label
          style={{
            fontSize: 11,
            color: theme.colors.textMuted,
            fontWeight: 700,
            letterSpacing: 2,
            textTransform: "uppercase",
            display: "block",
            marginBottom: 8,
          }}
        >
          Your name
        </label>
        <div style={{ position: "relative" }}>
          <span
            style={{
              position: "absolute",
              left: 14,
              top: "50%",
              transform: "translateY(-50%)",
              fontSize: 16,
            }}
          >
            &#128522;
          </span>
          <input
            value={myName}
            onChange={(e) => setMyName(e.target.value)}
            onFocus={() => setFocusedField("me")}
            onBlur={() => setTimeout(() => setFocusedField(null), 150)}
            placeholder="e.g. Jay"
            style={{
              width: "100%",
              padding: "14px 14px 14px 42px",
              borderRadius: theme.radius.md,
              border: `1.5px solid ${theme.colors.borderActive}`,
              background: theme.colors.bgCard,
              color: theme.colors.textPrimary,
              fontSize: 16,
              outline: "none",
              boxSizing: "border-box",
              fontFamily: theme.fonts.body,
            }}
          />
        </div>
        {focusedField === "me" && getSuggestions(myName).length > 0 && (
          <div style={{ display: "flex", gap: 6, marginTop: 6, flexWrap: "wrap" }}>
            {getSuggestions(myName).map((n) => (
              <button
                key={n}
                onMouseDown={() => setMyName(n)}
                style={{
                  padding: "4px 12px",
                  borderRadius: theme.radius.full,
                  border: "none",
                  background: "rgba(78,205,196,0.13)",
                  color: theme.colors.teal,
                  fontSize: 12,
                  fontWeight: 600,
                  cursor: "pointer",
                  fontFamily: theme.fonts.body,
                }}
              >
                {n}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Friends */}
      <div>
        <label
          style={{
            fontSize: 11,
            color: theme.colors.textMuted,
            fontWeight: 700,
            letterSpacing: 2,
            textTransform: "uppercase",
            display: "block",
            marginBottom: 8,
          }}
        >
          Friends
        </label>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {friends.map((f, i) => (
            <div key={i}>
              <div style={{ display: "flex", gap: 8 }}>
                <div style={{ position: "relative", flex: 1 }}>
                  <div
                    style={{
                      position: "absolute",
                      left: 12,
                      top: "50%",
                      transform: "translateY(-50%)",
                    }}
                  >
                    <Avatar
                      name={f || "?"}
                      color={
                        theme.colors.personColors[
                          (i + 1) % theme.colors.personColors.length
                        ]
                      }
                      size={24}
                    />
                  </div>
                  <input
                    value={f}
                    onChange={(e) => {
                      const nf = [...friends]
                      nf[i] = e.target.value
                      setFriends(nf)
                    }}
                    onFocus={() => setFocusedField(`friend-${i}`)}
                    onBlur={() => setTimeout(() => setFocusedField(null), 150)}
                    placeholder={`Friend ${i + 1}`}
                    style={{
                      width: "100%",
                      padding: "14px 14px 14px 46px",
                      borderRadius: theme.radius.md,
                      border: `1.5px solid ${theme.colors.border}`,
                      background: theme.colors.bgCard,
                      color: theme.colors.textPrimary,
                      fontSize: 16,
                      outline: "none",
                      boxSizing: "border-box",
                      fontFamily: theme.fonts.body,
                    }}
                  />
                  {contactsSupported && (
                    <button
                      onClick={() => pickContact(i)}
                      style={{
                        position: "absolute",
                        right: 10,
                        top: "50%",
                        transform: "translateY(-50%)",
                        background: "none",
                        border: "none",
                        fontSize: 18,
                        cursor: "pointer",
                        padding: 4,
                      }}
                    >
                      &#128100;
                    </button>
                  )}
                </div>
                {friends.length > 1 && (
                  <button
                    onClick={() => setFriends(friends.filter((_, idx) => idx !== i))}
                    style={{
                      width: 48,
                      borderRadius: theme.radius.md,
                      border: "none",
                      background: "rgba(255,107,107,0.12)",
                      color: theme.colors.red,
                      fontSize: 18,
                      cursor: "pointer",
                    }}
                  >
                    &times;
                  </button>
                )}
              </div>
              {focusedField === `friend-${i}` && getSuggestions(f).length > 0 && (
                <div style={{ display: "flex", gap: 6, marginTop: 6, flexWrap: "wrap" }}>
                  {getSuggestions(f).map((n) => (
                    <button
                      key={n}
                      onMouseDown={() => {
                        const nf = [...friends]
                        nf[i] = n
                        setFriends(nf)
                      }}
                      style={{
                        padding: "4px 12px",
                        borderRadius: theme.radius.full,
                        border: "none",
                        background: "rgba(78,205,196,0.13)",
                        color: theme.colors.teal,
                        fontSize: 12,
                        fontWeight: 600,
                        cursor: "pointer",
                        fontFamily: theme.fonts.body,
                      }}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
        <button
          onClick={() => setFriends([...friends, ""])}
          style={{
            marginTop: 10,
            width: "100%",
            padding: 12,
            borderRadius: theme.radius.md,
            border: "1.5px dashed rgba(255,255,255,0.12)",
            background: "transparent",
            color: "rgba(255,255,255,0.4)",
            fontSize: 14,
            cursor: "pointer",
            fontFamily: theme.fonts.body,
          }}
        >
          + Add another friend
        </button>
      </div>

      <PrimaryButton onClick={proceed} disabled={!canProceed} style={{ marginTop: 28 }}>
        Next &rarr; Add Items
      </PrimaryButton>
    </div>
  )
}
