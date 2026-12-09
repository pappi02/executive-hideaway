/**
 * Single source of truth for site-wide identity: name, description, contact
 * details, and social links. Consumed by layout metadata, JSON-LD, the
 * Footer, and the Contact page so these facts never drift out of sync.
 *
 * Set NEXT_PUBLIC_SITE_URL in the deployment environment to the real
 * production domain once one is registered — it feeds metadataBase,
 * canonical URLs, sitemap.xml, and robots.txt.
 */

export const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL ??
  // Vercel sets this to the project's production domain (custom domain if one
  // is attached, otherwise *.vercel.app), so canonical URLs never point at a
  // domain that isn't serving the site.
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000")
).replace(/\/+$/, "");

export const siteConfig = {
  name: "Executive Hideaway Resort & Spa",
  shortName: "Executive Hideaway",
  tagline: "Resort · Spa · Wellness",
  description:
    "Executive Hideaway Resort & Spa in Nairobi — accommodation, dining, grooming, spa, and wellness experiences. Contact our team to plan your stay.",
  url: siteUrl,
  locale: "en_KE",
  themeColor: "#0b0b0a",
} as const;

/**
 * The resort's games and entertainment side has its own website (a separate
 * project, "Gents Games and Ent"). Change the address here if it moves to its
 * own domain: the entertainment page and its links all read it from here.
 */
export const gentsSite = {
  name: "The Gents Games & Entertainment",
  url: "https://gents-games-and-entertainment.vercel.app",
  gamesUrl: "https://gents-games-and-entertainment.vercel.app/games",
  eventsUrl: "https://gents-games-and-entertainment.vercel.app/events",
  venueUrl: "https://gents-games-and-entertainment.vercel.app/venue",
} as const;

export const businessContact = {
  primaryPhone: "+254 719 506 995",
  primaryPhoneHref: "tel:+254719506995",
  whatsappNumber: "254719506995",
  whatsappUrl: "https://wa.me/254719506995",
  secondaryPhones: [
    { label: "+254 111 500 150", href: "tel:+254111500150" },
  ],
  email: "executivehideawaybarberandspa@gmail.com",
  emailHref: "mailto:executivehideawaybarberandspa@gmail.com",
  location: {
    address: "275 Nyeri close, kileleshwa estate, Moi, Nairobi Area, 00100",
    city: "Nairobi",
    region: "Nairobi County",
    country: "KE",
    postalCode: "00100",
    placeLabel: "PQ9H+2M Nairobi",
    // The venue's own Google Maps listing (place 0x182f1b003f17d659:0xcd16e03dedfdc84d).
    googleMapsUrl: "https://maps.app.goo.gl/5pxCeKhh6aQ1fR1R6",
    // Exact pin of the Google Maps listing — used for JSON-LD geo.
    latitude: -1.2824949,
    longitude: 36.7792489,
  },
  socialLinks: [
    {
      platform: "Instagram",
      href: "https://www.instagram.com/executivehideawayspa?igsh=MW5lMW5uN3g2eHdmYg==",
      ariaLabel: "Follow us on Instagram",
    },
    {
      platform: "TikTok",
      href: "https://vm.tiktok.com/ZS9BygQc6QDqW-CcJUt/",
      ariaLabel: "Follow us on TikTok",
    },
  ],
  // The single source of truth for opening hours: every page that displays them
  // reads from this array, so it can never contradict itself. If the hours change,
  // update spaHours below as well: it drives booking times and search results.
  openingHours: [
    { day: "Monday", time: "9:00 am – 10:00 pm" },
    { day: "Tuesday", time: "9:00 am – 10:00 pm" },
    { day: "Wednesday", time: "9:00 am – 10:00 pm" },
    { day: "Thursday", time: "9:00 am – 10:00 pm" },
    { day: "Friday", time: "9:00 am – 10:00 pm" },
    { day: "Saturday", time: "9:00 am – 10:00 pm" },
    { day: "Sunday", time: "9:00 am – 10:00 pm" },
  ],
  spaHours: { opens: "09:00", closes: "22:00" },
};

/**
 * Collapses consecutive days that share identical hours into a single
 * "Monday – Sunday" style range, so the UI never has to hardcode a summary
 * that can drift out of sync with the day-by-day source above.
 */
function summarizeOpeningHours(
  hours: typeof businessContact.openingHours,
): { label: string; time: string }[] {
  const summary: { firstDay: string; lastDay: string; time: string }[] = [];

  for (const { day, time } of hours) {
    const last = summary[summary.length - 1];

    if (last && last.time === time) {
      last.lastDay = day;
    } else {
      summary.push({ firstDay: day, lastDay: day, time });
    }
  }

  return summary.map(({ firstDay, lastDay, time }) => ({
    label: firstDay === lastDay ? firstDay : `${firstDay} – ${lastDay}`,
    time,
  }));
}

/**
 * Whether an "HH:mm" time is one an appointment can start at: from opening up to and
 * including closing. A treatment may run past closing, whatever its length.
 */
export function isWithinSpaHours(time: string) {
  const { opens, closes } = businessContact.spaHours;
  return time >= opens && time <= closes;
}

export const SPA_HOURS_MESSAGE = "We’re open 9:00 am to 10:00 pm. Please choose a time within those hours.";

export const openingHoursSummary = summarizeOpeningHours(
  businessContact.openingHours,
);
