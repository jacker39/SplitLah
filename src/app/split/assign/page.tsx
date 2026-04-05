"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { theme } from "@/lib/theme"
import { useSplitStore } from "@/lib/split-store"
import { Avatar } from "@/components/ui/Avatar"
import { BackButton } from "@/components/ui/BackButton"
import { StepLabel } from "@/components/ui/StepLabel"
import { PrimaryButton } from "@/components/ui/PrimaryButton"
import { Toggle } from "@/components/ui/Toggle"
import type { Person } from "@/lib/types"

const SST_RATE = 0.06
const SERVICE_RATE = 0.1

export default function AssignPage() {
  const router = useRouter()
  const people = useSplitStore((s) => s.people)
  const items = useSplitStore((s) => s.items)
  const setPeople = useSplitStore((s) => s.setPeople)

  const [assignments, setAssignments] = useState<Record<number, number[]>>({})
  const [activeItem, setActiveItem] = useState<number | null>(null)
  const [includeTax, setIncludeTax] = useState(true)
  const [includeService, setIncludeService] = useState(true)

  const toggle = (itemId: number, pi: number) =>
    setAssignments((prev) => {
      const cur = prev[itemId] || []
      return {
        ...prev,
        [itemId]: cur.includes(pi) ? cur.filter((x) => x !== pi) : [...cur, pi],
      }
    })

  const subtotal = items.reduce((s, i) => s + i.price, 0)
  const tax = includeTax ? subtotal * SST_RATE : 0
  const service = includeService ? subtotal * SERVICE_RATE : 0
  const total = subtotal + tax + service
  const mult = subtotal > 0 ? total / subtotal : 1
  const unassigned = items.filter((i) => !(assignments[i.id] || []).length).length

  const compute = () => {
    const results: Person[] = people.map((person, idx) => {
      const myItems = items.filter((item) =>
        assignments[item.id]?.includes(idx)
      )
      const amount = myItems.reduce((sum, item) => {
        const shared = assignments[item.id].length
        return sum + (item.price * mult) / shared
      }, 0)
      return {
        ...person,
        amount,
        items: myItems.map((item) => ({
          id: item.id,
          name: item.name,
          originalPrice: item.price,
          shared: assignments[item.id].length,
          price: (item.price * mult) / assignments[item.id].length,
        })),
      }
    })
    setPeople(results)
    router.push("/split/summary")
  }

  return (
    <div style={{ padding: `20px ${theme.spacing.pagePadding} 48px` }}>
      <BackButton onClick={() => router.push("/split/receipt")} />
      <StepLabel step="assign" text="Step 3" />
      <div
        style={{
          fontFamily: theme.fonts.heading,
          fontWeight: 800,
          fontSize: 26,
          color: theme.colors.textPrimary,
          marginBottom: 4,
        }}
      >
        Who had what?
      </div>
      <div
        style={{
          fontSize: 13,
          color: theme.colors.textMuted,
          marginBottom: 18,
        }}
      >
        Tap item &rarr; tap who ate it
      </div>

      {/* Avatar row */}
      <div
        style={{
          display: "flex",
          gap: 10,
          marginBottom: 18,
          overflowX: "auto",
          paddingBottom: 2,
        }}
      >
        {people.map((p, i) => (
          <div
            key={i}
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 4,
              flexShrink: 0,
            }}
          >
            <Avatar name={p.name} color={p.color} size={38} />
            <span
              style={{
                fontSize: 10,
                color: theme.colors.textSecondary,
                fontWeight: 600,
              }}
            >
              {p.name.split(" ")[0]}
            </span>
          </div>
        ))}
      </div>

      {/* Items */}
      <div
        style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 18 }}
      >
        {items.map((item) => {
          const assigned = assignments[item.id] || []
          const isActive = activeItem === item.id
          return (
            <div key={item.id}>
              <div
                onClick={() => setActiveItem(isActive ? null : item.id)}
                style={{
                  background: isActive
                    ? "rgba(168,230,207,0.09)"
                    : theme.colors.bgCard,
                  border: `1.5px solid ${
                    isActive ? "rgba(168,230,207,0.3)" : "transparent"
                  }`,
                  borderRadius: isActive ? "14px 14px 0 0" : theme.radius.md,
                  padding: "12px 14px",
                  cursor: "pointer",
                  transition: "all 0.15s",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <div style={{ flex: 1 }}>
                    <div
                      style={{
                        color: theme.colors.textPrimary,
                        fontSize: 14,
                        fontWeight: 500,
                      }}
                    >
                      {item.name}
                    </div>
                    <div
                      style={{
                        display: "flex",
                        gap: 4,
                        marginTop: 5,
                        flexWrap: "wrap",
                      }}
                    >
                      {assigned.length === 0 ? (
                        <span
                          style={{
                            fontSize: 11,
                            color: theme.colors.red,
                            background: "rgba(255,107,107,0.1)",
                            padding: "2px 8px",
                            borderRadius: theme.radius.full,
                          }}
                        >
                          unassigned
                        </span>
                      ) : (
                        assigned.map((pi) => (
                          <span
                            key={pi}
                            style={{
                              fontSize: 11,
                              background: people[pi].color + "25",
                              color: people[pi].color,
                              padding: "2px 8px",
                              borderRadius: theme.radius.full,
                              fontWeight: 600,
                            }}
                          >
                            {people[pi].name.split(" ")[0]}
                          </span>
                        ))
                      )}
                    </div>
                  </div>
                  <div
                    style={{ display: "flex", alignItems: "center", gap: 8 }}
                  >
                    <span
                      style={{
                        color: theme.colors.green,
                        fontWeight: 700,
                        fontSize: 14,
                        fontFamily: theme.fonts.heading,
                      }}
                    >
                      RM {item.price.toFixed(2)}
                    </span>
                    <span
                      style={{
                        color: "rgba(255,255,255,0.25)",
                        fontSize: 12,
                      }}
                    >
                      {isActive ? "\u25B2" : "\u25BC"}
                    </span>
                  </div>
                </div>
              </div>
              {isActive && (
                <div
                  style={{
                    background: "rgba(168,230,207,0.04)",
                    border: "1.5px solid rgba(168,230,207,0.18)",
                    borderTop: "none",
                    borderRadius: "0 0 14px 14px",
                    padding: "12px 14px",
                    display: "flex",
                    flexWrap: "wrap",
                    gap: 8,
                  }}
                >
                  {people.map((p, pi) => (
                    <button
                      key={pi}
                      onClick={() => toggle(item.id, pi)}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 7,
                        padding: "8px 14px",
                        borderRadius: theme.radius.full,
                        border: "none",
                        cursor: "pointer",
                        background: assigned.includes(pi)
                          ? p.color
                          : "rgba(255,255,255,0.08)",
                        color: assigned.includes(pi)
                          ? theme.colors.bg
                          : "rgba(255,255,255,0.6)",
                        fontWeight: assigned.includes(pi) ? 700 : 500,
                        fontSize: 13,
                        fontFamily: theme.fonts.body,
                        transition: "all 0.15s",
                      }}
                    >
                      <Avatar
                        name={p.name}
                        color={assigned.includes(pi) ? theme.colors.bg : p.color}
                        size={20}
                      />
                      {p.name.split(" ")[0]}
                      {p.isMe ? " (me)" : ""}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )
        })}
      </div>

      {/* Charges */}
      <div
        style={{
          background: theme.colors.bgCard,
          borderRadius: theme.radius.md,
          padding: theme.spacing.cardPadding,
          marginBottom: 18,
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
          Charges
        </div>
        {[
          { label: "SST (6%)", val: includeTax, set: setIncludeTax, amount: tax },
          {
            label: "Service (10%)",
            val: includeService,
            set: setIncludeService,
            amount: service,
          },
        ].map(({ label, val, set, amount }) => (
          <div
            key={label}
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 10,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <Toggle val={val} set={set} />
              <span style={{ color: theme.colors.textSecondary, fontSize: 14 }}>
                {label}
              </span>
            </div>
            <span
              style={{
                color: val ? theme.colors.teal : theme.colors.textDisabled,
                fontSize: 14,
                fontFamily: theme.fonts.heading,
              }}
            >
              RM {amount.toFixed(2)}
            </span>
          </div>
        ))}
        <div
          style={{
            borderTop: "1px solid rgba(255,255,255,0.07)",
            paddingTop: 10,
            marginTop: 2,
            display: "flex",
            justifyContent: "space-between",
          }}
        >
          <span style={{ color: theme.colors.textPrimary, fontWeight: 700 }}>
            Total
          </span>
          <span
            style={{
              color: theme.colors.textPrimary,
              fontWeight: 700,
              fontFamily: theme.fonts.heading,
            }}
          >
            RM {total.toFixed(2)}
          </span>
        </div>
      </div>

      <PrimaryButton
        onClick={compute}
        disabled={unassigned > 0}
        variant="green"
      >
        {unassigned === 0
          ? "Calculate Splits \u2192"
          : `${unassigned} item${unassigned !== 1 ? "s" : ""} still unassigned`}
      </PrimaryButton>
    </div>
  )
}
