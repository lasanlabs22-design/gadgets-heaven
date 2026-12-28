const given = process.env.NEXT_PUBLIC_SITE_URL ?? "";
const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;

/**
 * The public address, for link previews, the sitemap and emails. On Vercel it falls back
 * to the project's own domain, also when a localhost value was copied into the settings.
 */
export const siteUrl = (
  given && !(vercel && given.includes("localhost")) ? given : vercel ? `https://${vercel}` : "http://localhost:3000"
).replace(/\/$/, "");

/** Picture shown when a link is shared. WhatsApp needs a JPG or PNG, and a small file. */
export const shareImage = (name: string, alt: string) => ({ url: `/images/share/${name}.jpg`, width: 1200, height: 630, alt });
