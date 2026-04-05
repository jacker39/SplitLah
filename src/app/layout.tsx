import type { Metadata } from "next"
import "./globals.css"

export const metadata: Metadata = {
  title: "SplitLah — Bill Splitting for Malaysians",
  description:
    "Split bills with friends and share payment links. Made for Malaysians.",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Syne:wght@700;800&family=DM+Sans:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  )
}
