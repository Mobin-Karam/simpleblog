import type { Metadata } from "next";
import Script from "next/script";
import { ThemeToggle } from "@/components/theme-toggle";
import { siteUrl } from "@/lib/site-url";

const profileImageUrl = new URL("/mobinkaram.jpeg", siteUrl).toString();
const gaMeasurementId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;
const siteTitle = "Mobin Karam | Software Engineer, Full-Stack Developer & Security";

export const siteMetadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: siteTitle, template: "%s | Mobin Karam" },
  description: "Writing by Mobin Karam on software, projects, and technology.",
  authors: [{ name: "Mobin Karam", url: siteUrl }],
  creator: "Mobin Karam",
  publisher: "Mobin Karam",
  alternates: { canonical: "/", types: { "application/rss+xml": `${siteUrl}/rss.xml` } },
  openGraph: { type: "website", locale: "en_US", url: "/", siteName: "Mobin Karam", title: "Blog | Mobin Karam", description: "Writing on software, projects, and technology.", images: [{ url: profileImageUrl, width: 400, height: 400, alt: "Mobin Karam (مبین کرم)" }] },
  twitter: { card: "summary", title: "Blog | Mobin Karam", description: "Writing on software, projects, and technology.", images: [profileImageUrl] },
  icons: { icon: "/favicon.png", shortcut: "/favicon.png", apple: "/favicon.png" },
  robots: { index: true, follow: true, "max-image-preview": "large" },
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION,
    other: process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION ? { "msvalidate.01": process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION } : undefined,
  },
};

export function SiteRootLayout({ children, locale }: Readonly<{ children: React.ReactNode; locale: "en" | "fa" }>) {
  const personLd = { "@context": "https://schema.org", "@type": "Person", name: "Mobin Karam", alternateName: "مبین کرم", url: siteUrl, image: profileImageUrl, jobTitle: "Software Engineer", email: "mohammadmobinkaram@gmail.com", sameAs: ["https://github.com/Mobin-Karam", "https://www.linkedin.com/in/mobin-karam/", "https://t.me/linoxch"] };
  return <html lang={locale === "fa" ? "fa-IR" : "en"} dir={locale === "fa" ? "rtl" : "ltr"} suppressHydrationWarning><body><header className="site-header"><a href="/" className="brand" aria-label="Mobin Karam home">MK<span>.</span></a><p>Notes on building useful things.</p><ThemeToggle /></header>{children}<footer className="site-footer"><nav aria-label="Contact and social links"><a href="mailto:mohammadmobinkaram@gmail.com">mohammadmobinkaram@gmail.com</a><a href="https://www.linkedin.com/in/mobin-karam/">LinkedIn</a><a href="https://github.com/Mobin-Karam">GitHub</a><a href="https://t.me/linoxch">Telegram · linoxch</a></nav><p>© {new Date().getFullYear()} Mobin Karam</p></footer><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personLd) }} />{gaMeasurementId && <><Script src={`https://www.googletagmanager.com/gtag/js?id=${gaMeasurementId}`} strategy="afterInteractive" /><Script id="google-analytics" strategy="afterInteractive">{`window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag('js', new Date()); gtag('config', '${gaMeasurementId}');`}</Script></>}</body></html>;
}
