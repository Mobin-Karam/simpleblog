import type { Metadata } from "next";
import "./globals.css";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://mobinkaram.ir";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "Mobin Karam — Notes", template: "%s | Mobin Karam" },
  description: "Writing by Mobin Karam on software, projects, and technology.",
  alternates: { canonical: "/" },
  openGraph: { type: "website", siteName: "Mobin Karam", title: "Mobin Karam — Notes", description: "Writing on software, projects, and technology." },
  twitter: { card: "summary_large_image" },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body><header className="site-header"><a href="/" className="brand" aria-label="Mobin Karam home">MK<span>.</span></a><p>Notes on building useful things.</p></header>{children}<footer>© {new Date().getFullYear()} Mobin Karam</footer></body></html>;
}
