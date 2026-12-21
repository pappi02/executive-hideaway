import type { Metadata } from "next";
import Link from "next/link";
import LegalPage from "@/components/legal/LegalPage";
import { buildMetadata } from "@/lib/seo";
import { businessContact, siteConfig } from "@/lib/site-config";

export const metadata: Metadata = buildMetadata({
  title: "Privacy Notice",
  description: `How ${siteConfig.name} collects, uses and protects the personal data you share when you make a booking request, order food and drinks in our app, join Hideaway Rewards or contact us.`,
  path: "/privacy",
});

export default function PrivacyPage() {
  const { email, emailHref, primaryPhone, primaryPhoneHref, location } = businessContact;

  return (
    <LegalPage
      eyebrow="Your data"
      title="Privacy Notice"
      updated="2026-12-21"
      intro={
        <p>
          This notice explains what personal data {siteConfig.name} (&ldquo;we&rdquo;, &ldquo;us&rdquo;) collects through this
          website and the Hideaway food &amp; drinks app, why we collect it, and the rights you have under Kenya&apos;s Data
          Protection Act, 2019.
        </p>
      }
    >
      <section>
        <h2>Who is responsible for your data</h2>
        <p>
          {siteConfig.name}, {location.address}, is the data controller for the personal data described here. Questions or
          requests about your data can be sent to <a href={emailHref}>{email}</a> or by phone on{" "}
          <a href={primaryPhoneHref}>{primaryPhone}</a>.
        </p>
      </section>

      <section>
        <h2>What we collect</h2>
        <ul>
          <li>
            <strong>Appointment requests</strong> (spa, barber and wellness): your name, phone number, preferred date and
            time, the services you choose, and any notes you add.
          </li>
          <li>
            <strong>Accommodation requests:</strong> your name, phone number, the room, check-in and check-out dates, number
            of guests, and any special request.
          </li>
          <li>
            <strong>Food and drinks orders</strong> placed in our app: your name, phone number, how you want the order (to
            your room, at your table, for pickup or delivered), your room number, table or delivery address, what you
            ordered, any notes for the kitchen, how you chose to pay, and the order&apos;s progress. For M-Pesa payments we
            also keep the M-Pesa receipt number.
          </li>
          <li>
            <strong>Hideaway Rewards</strong>, if you join: your email address, your points balance, and a history of the
            points you earn and use, linked to your orders.
          </li>
          <li>
            <strong>Messages you send us</strong> by WhatsApp, phone or email.
          </li>
        </ul>
        <p className="mt-3">
          Please don&apos;t include health details in the notes unless they matter for your treatment (for example, a
          pregnancy or an allergy). If you do, we use them only to keep your treatment safe.
        </p>
      </section>

      <section>
        <h2>How the website handles it</h2>
        <p>
          When you continue from a booking form, we save your name, phone number and a short summary of the request (the
          services or room, and the date and time or dates) in our booking records, so we can follow up if your message
          doesn&apos;t reach us. The website then prepares a WhatsApp message containing your request and opens WhatsApp so
          that you can review it and send it to us yourself. Notes and special requests aren&apos;t saved in our records;
          they go only in your WhatsApp message.
        </p>
        <p className="mt-3">
          While you choose services, your selection is kept in your own browser for that session only (session storage) so
          that it survives a page refresh. It is cleared when you close the tab. If you close the &ldquo;install the
          app&rdquo; prompt, your browser remembers that for two weeks (local storage) so it doesn&apos;t keep asking; it
          holds only the date, nothing about you. Promotional pop-ups work the same way, remembering the day one was last shown so that it appears once a day. Our staff sign-in also uses a security cookie and keeps scrambled records of sign-in attempts for up to a day. This website doesn&apos;t use advertising or analytics cookies.
        </p>
      </section>

      <section>
        <h2>How the app handles it</h2>
        <p>
          When you place an order, it is saved in our order records so that our kitchen, bar and staff can prepare and
          deliver it. Staff see your name, phone number, location and order so they can bring it to you or call you about
          it. If you bill an order to your room, staff check that the name matches the room before adding it to your bill.
        </p>
        <p className="mt-3">
          If you pay by M-Pesa, we send your phone number and the order total to Safaricom, which shows the payment prompt
          on your phone. Safaricom tells us whether the payment went through and gives us the receipt number. We never see
          or store your M-Pesa PIN.
        </p>
        <p className="mt-3">
          To join Hideaway Rewards you give us your email address, and we email you a six-digit code to prove it&apos;s
          yours. There is no password. We store sign-in codes and app sign-ins only in scrambled form; codes expire after
          ten minutes and are deleted once used. We use your email address only to sign you in. We don&apos;t send
          marketing emails, and we don&apos;t share it.
        </p>
        <p className="mt-3">
          The app keeps a few things on your phone: your bag, the orders you placed from it (so you can follow them), the
          name, phone number, room, table and address you last used (so you don&apos;t have to type them again), a copy of
          the menu, and your Rewards sign-in. Deleting the app removes them; signing out of Rewards removes the sign-in.
          The app doesn&apos;t use advertising or analytics tools and doesn&apos;t track your location.
        </p>
      </section>

      <section>
        <h2>Why we use it</h2>
        <ul>
          <li>To respond to your request, confirm availability, and arrange your appointment or stay.</li>
          <li>To prepare, deliver and take payment for your food and drinks orders.</li>
          <li>To run Hideaway Rewards: adding points for your orders and taking off the points you use.</li>
          <li>To contact you about your booking, including changes and reminders.</li>
          <li>To keep the records we need to run the business and meet our legal and tax obligations.</li>
        </ul>
        <p className="mt-3">
          We use your details because you asked us to arrange a booking or fulfil an order, and because we have a
          legitimate interest in running our bookings and orders. We hold Rewards details because you chose to join. We
          don&apos;t sell your data or use it for marketing without your consent.
        </p>
      </section>

      <section>
        <h2>Who else processes it</h2>
        <p>
          Booking messages travel through WhatsApp, a service of Meta Platforms, which may process data outside Kenya under
          its own privacy policy. Our website and its images are hosted by Vercel, and our booking, order and Rewards
          records are held in a database run by Supabase; both operate outside Kenya, currently in Ireland. M-Pesa payments
          are processed by Safaricom in Kenya. Rewards sign-in emails are sent by Resend, which may process your email
          address in the United States. We don&apos;t share your details with anyone else except where the law requires
          it.
        </p>
      </section>

      <section>
        <h2>How long we keep it</h2>
        <p>
          We delete saved booking records after 12 months. We keep order records, including payment details, for as long
          as we need them for accounting and tax, and then delete them. Your Rewards account stays open until you ask us
          to close it; we then delete your email address and points. We keep booking conversations for as long as we need them to manage your booking and any follow-up, and then delete
          them, unless we must keep a record for legal, tax or accounting reasons.
        </p>
      </section>

      <section>
        <h2>Your rights</h2>
        <p>Under the Data Protection Act, 2019 you have the right to:</p>
        <ul>
          <li>be told how your personal data is used (this notice);</li>
          <li>access the personal data we hold about you;</li>
          <li>ask us to correct data that is wrong or delete data we no longer need, including closing your Rewards account;</li>
          <li>object to processing, including any direct marketing.</li>
        </ul>
        <p className="mt-3">
          Contact us at <a href={emailHref}>{email}</a> to use these rights. If you&apos;re unhappy with our response, you can
          complain to the{" "}
          <a href="https://www.odpc.go.ke" target="_blank" rel="noopener noreferrer">
            Office of the Data Protection Commissioner
          </a>
          .
        </p>
      </section>

      <section>
        <h2>Related</h2>
        <p>
          See our <Link href="/terms">booking terms</Link> for how requests, confirmations and cancellations work.
        </p>
      </section>
    </LegalPage>
  );
}
