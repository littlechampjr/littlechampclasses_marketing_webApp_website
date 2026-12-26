import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage, Mail, Phone, Ul, type LegalSection } from "@/components/legal/LegalPage";
import { legal, site } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Terms of use",
  description: `The terms that apply when you use ${site.name}'s website, app, live classes and paid programs.`,
};

const sections: LegalSection[] = [
  {
    id: "about",
    title: "About these terms",
    body: (
      <>
        <p>
          These terms of use (&quot;Terms&quot;) apply to {site.name} (&quot;{site.name}&quot;, &quot;we&quot;, &quot;us&quot;, &quot;our&quot;)
          and to everything we offer: the website at {site.domain}, the {`${site.name} mobile app`}, live online classes, class recordings,
          notes, tests and quizzes, the Fun Zone, and any paid program or demo class (together, the &quot;Services&quot;).
        </p>
        <p>
          By creating an account, booking a demo class, buying a program or otherwise using the Services, you agree to these Terms and to
          our <Link className="font-semibold text-orange-600 hover:underline" href="/policies/privacy">privacy policy</Link> and{" "}
          <Link className="font-semibold text-orange-600 hover:underline" href="/policies/refund">refund &amp; cancellation policy</Link>.
          If you do not agree, please do not use the Services.
        </p>
      </>
    ),
  },
  {
    id: "eligibility",
    title: "Who can use Little Champ Junior",
    body: (
      <>
        <p>
          Our classes are made for children in Class 1 to Class 8. Children cannot sign up on their own: an account must be created and
          managed by a parent or legal guardian who is at least 18 years old (the &quot;Parent&quot;).
        </p>
        <p>
          The Parent accepts these Terms on behalf of the child, gives consent for the child&apos;s use of the Services, and is
          responsible for how the account is used. We encourage a parent or adult to be nearby during live classes, especially for
          younger children.
        </p>
      </>
    ),
  },
  {
    id: "account",
    title: "Your account and sign-in",
    body: (
      <>
        <p>
          You sign in with your mobile number and a one-time password (OTP) that we send by SMS. There is no separate password. Please
          make sure that:
        </p>
        <Ul>
          <li>the mobile number belongs to you, the Parent, and you keep access to it;</li>
          <li>you never share an OTP with anyone. Our team will never ask you for an OTP on a call or a message;</li>
          <li>the child&apos;s name and class you give us are correct, so we can place the child in the right batch.</li>
        </Ul>
        <p>
          You are responsible for all activity on your account. If you believe someone else has used it, tell us at once at <Mail />.
          One paid program is for one child; sharing an account or a class link with other children is not allowed.
        </p>
      </>
    ),
  },
  {
    id: "classes",
    title: "Live classes, batches and schedules",
    body: (
      <>
        <p>
          Each program runs in batches with a published timetable. Classes are held live, online, inside our website and app. Your
          child joins from the <strong>My classes</strong> page shortly before the start time.
        </p>
        <Ul>
          <li>
            We may change a class&apos;s time, date or teacher when needed (for example, a teacher is unwell). We will show the change in
            your timetable and, where possible, tell you in advance.
          </li>
          <li>If we cancel a class, we will reschedule it or make the recording available.</li>
          <li>
            A class missed by the child is not repeated live, but where a recording exists it will appear in <strong>Class videos</strong>.
          </li>
          <li>A good internet connection and an updated browser or app are needed. We are not responsible for problems with your device or network.</li>
        </Ul>
      </>
    ),
  },
  {
    id: "conduct",
    title: "Behaviour in live classes",
    body: (
      <>
        <p>
          We want every class to be a safe, kind place to learn. Children speak only when the teacher invites them, and children&apos;s
          cameras are never turned on. In class, on chat and in doubts, children and parents must not:
        </p>
        <Ul>
          <li>use rude, hurtful, abusive or inappropriate language, or bully anyone;</li>
          <li>share phone numbers, addresses, social media handles or other personal details;</li>
          <li>post links, advertisements or anything unrelated to learning;</li>
          <li>record, photograph, screen-capture, download or share classes, recordings or other children&apos;s names or voices.</li>
        </Ul>
        <p>
          Teachers can mute a child or remove them from a class. We may suspend or close an account that breaks these rules, without a
          refund for classes already held.
        </p>
      </>
    ),
  },
  {
    id: "content",
    title: "Recordings, notes and our content",
    body: (
      <>
        <p>
          All class recordings, notes, worksheets, tests, videos, characters, the {site.name} name and logo, and the design of our website
          and app belong to {site.name} or our licensors and are protected by copyright and trademark law.
        </p>
        <p>
          We give you a personal, non-transferable right to view this content for your child&apos;s own learning while your access
          lasts. You may not copy, sell, upload, broadcast or share it, or use it to train software, without our written permission.
        </p>
        <p>
          Live classes may be recorded so children can revise later. Recordings show the teacher and the lesson; a child&apos;s voice may
          be heard if the teacher invited the child to speak.
        </p>
      </>
    ),
  },
  {
    id: "payments",
    title: "Prices and payments",
    body: (
      <>
        <p>
          Prices are shown in Indian Rupees (₹) on the program or demo page and include applicable taxes unless stated otherwise.
          Payments are processed securely by our payment partner, Razorpay; we never see or store your full card, UPI or bank details.
        </p>
        <Ul>
          <li>Your access starts when the payment is confirmed. If money is deducted but access does not start, contact us with the payment reference.</li>
          <li>Offers and coupons are valid only for the period and programs stated, cannot be combined unless stated, and cannot be exchanged for cash.</li>
          <li>We may change prices for future purchases. A price change never affects a program you have already paid for.</li>
        </Ul>
        <p>
          Refunds are covered by our{" "}
          <Link className="font-semibold text-orange-600 hover:underline" href="/policies/refund">
            refund &amp; cancellation policy
          </Link>
          .
        </p>
      </>
    ),
  },
  {
    id: "communication",
    title: "Calls and messages from us",
    body: (
      <p>
        When you book a demo class or buy a program, you agree that our team may call you or send SMS, WhatsApp or email messages about
        your booking, your child&apos;s classes, progress and our programs, even if your number is registered on the DND list. You can ask us
        to stop promotional messages at any time by writing to <Mail />; messages about classes you have paid for will continue.
      </p>
    ),
  },
  {
    id: "third-party",
    title: "Third-party services and links",
    body: (
      <p>
        The Services use trusted partners for payments, SMS, video classes and hosting, and may link to other websites or apps. Those
        partners have their own terms, and we are not responsible for websites or apps we do not control.
      </p>
    ),
  },
  {
    id: "liability",
    title: "Our responsibility",
    body: (
      <>
        <p>
          We work hard to give every child excellent classes, but learning results depend on many things, so we do not promise particular
          marks, ranks or outcomes. The Services are provided &quot;as is&quot;, and from time to time they may be unavailable for maintenance
          or for reasons beyond our control.
        </p>
        <p>
          To the extent the law allows, we are not liable for indirect or consequential losses, and our total liability for any claim is
          limited to the amount you paid us for the program concerned. Nothing in these Terms limits your rights under Indian consumer law.
        </p>
      </>
    ),
  },
  {
    id: "suspension",
    title: "Suspending or closing an account",
    body: (
      <p>
        You can delete your account at any time from the app (Profile → Delete account) or from our{" "}
        <Link className="font-semibold text-orange-600 hover:underline" href="/delete-account">
          delete account page
        </Link>
        . We may suspend or close an account that breaks these Terms, misuses the Services, or is used for fraud. Where the breach is
        minor, we will warn you first.
      </p>
    ),
  },
  {
    id: "law",
    title: "Governing law and disputes",
    body: (
      <p>
        These Terms are governed by the laws of India. If you have a complaint, please contact us first. Most issues are solved in a
        single call. If a dispute cannot be resolved, it will be decided by the competent courts in India.
      </p>
    ),
  },
  {
    id: "changes",
    title: "Changes to these terms",
    body: (
      <p>
        We may update these Terms as our Services grow. The date at the top shows the latest version. If we make an important change, we
        will tell you on the website or in the app. Using the Services after a change means you accept the updated Terms.
      </p>
    ),
  },
  {
    id: "contact",
    title: "Contact and grievances",
    body: (
      <>
        <p>
          For any question or complaint about these Terms, call <Phone /> ({legal.supportHours}) or email <Mail />.
        </p>
        <p>
          <strong className="text-slate-800">Grievance Officer:</strong> complaints can be sent to the Grievance Officer, {site.name}, at{" "}
          <Mail />. We acknowledge a complaint within 24 hours and aim to resolve it within 15 days, as set out in the Information
          Technology (Intermediary Guidelines and Digital Media Ethics Code) Rules, 2021.
        </p>
      </>
    ),
  },
];

export default function TermsPage() {
  return (
    <LegalPage
      eyebrow="Legal"
      title="Terms of use"
      intro={
        <p>
          The simple rules for using {site.name}: who can join, how classes and payments work, and how we keep every class safe for
          children.
        </p>
      }
      sections={sections}
    />
  );
}
