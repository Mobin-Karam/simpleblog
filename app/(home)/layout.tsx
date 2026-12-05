import { SiteRootLayout, siteMetadata } from "@/components/site-root-layout";
import "../globals.css";

export const metadata = siteMetadata;

export default function HomeLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <SiteRootLayout locale="en">{children}</SiteRootLayout>;
}
