const configuredSiteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.mobinkaram.ir";
const canonicalUrl = new URL(configuredSiteUrl);

// The apex domain permanently redirects to www in production. Keep every
// canonical, sitemap, feed, and structured-data URL on the final host.
if (canonicalUrl.hostname === "mobinkaram.ir") {
  canonicalUrl.hostname = "www.mobinkaram.ir";
}
if (canonicalUrl.hostname === "www.mobinkaram.ir") {
  canonicalUrl.protocol = "https:";
}

export const siteUrl = canonicalUrl.origin;
