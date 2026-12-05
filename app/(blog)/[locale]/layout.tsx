import { SiteRootLayout, siteMetadata } from "@/components/site-root-layout";
import "../../globals.css";

export const metadata = siteMetadata;

export default async function BlogLayout({ children, params }: Readonly<{ children: React.ReactNode; params: Promise<{ locale: string }> }>) {
  const { locale } = await params;
  return <SiteRootLayout locale={locale === "fa" ? "fa" : "en"}>{children}</SiteRootLayout>;
}
