import { getBaseURL } from "@lib/util/env"
import { Metadata } from "next"
import { Montserrat, Overpass } from "next/font/google"
import "styles/globals.css"

const overpass = Overpass({
  subsets: ["latin", "latin-ext"],
  variable: "--font-overpass",
  display: "swap",
})

const montserrat = Montserrat({
  subsets: ["latin", "latin-ext"],
  variable: "--font-montserrat",
  display: "swap",
})

export const metadata: Metadata = {
  metadataBase: new URL(getBaseURL()),
}

export default function RootLayout(props: { children: React.ReactNode }) {
  return (
    <html
      lang="az"
      data-mode="light"
      className={`${overpass.variable} ${montserrat.variable}`}
    >
      <head>
        <link rel="ucp" href="/.well-known/ucp" />
      </head>
      <body>
        <main className="relative">{props.children}</main>
      </body>
    </html>
  )
}
