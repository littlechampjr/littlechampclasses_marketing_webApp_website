import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage, Mail, Phone, Ul, type LegalSection } from "@/components/legal/LegalPage";
import { legal, site } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Privacy policy",
  description: `How ${site.name} collects, uses, protects and deletes information about parents and children.`,
};

const sections: LegalSection[] = [
  {
    id: "scope",
    title: "Who we are and what this covers",
    body: (
      <>
        <p>
          {site.name} (&quot;we&quot;, &quot;us&quot;) runs live online classes for children in Class 1 to Class 8 through {site.domain}{" "}
          and the {site.name} mobile app. This policy explains what information we collect, why, who we share it with, how long we keep
          it, and the choices you have.
        </p>
        <p>
          It is written for parents and guardians, because accounts on {site.name} are created and managed by a parent. We follow the
          Digital Personal Data Protection Act, 2023 and the Information Technology Act, 2000 and its rules.
        </p>
      </>
    ),
  },
  {
    id: "collect",
    title: "Information we collect",
    body: (
      <>
        <p>
          <strong className="text-slate-800">What you give us</strong>
        </p>
        <Ul>
          <li>Parent&apos;s mobile number (used for sign-in by OTP) and, if you choose to give it, an email address.</li>
          <li>Child&apos;s first name, class and learning goal, so we can place the child in the right batch.</li>
          <li>Demo bookings, program purchases, feedback, doubts asked to teachers and parent–teacher meeting requests.</li>
        </Ul>
        <p>
          <strong className="text-slate-800">What is created when your child learns</strong>
        </p>
        <Ul>
          <li>Class attendance, chat messages, raised hands, poll and quiz answers, and class ratings.</li>
          <li>Test and daily challenge attempts, scores, streaks and report cards.</li>
          <li>
            Audio, only when a teacher invites the child to speak. Children&apos;s cameras are never switched on in our classes.
          </li>
        </Ul>
        <p>
          <strong className="text-slate-800">Technical information</strong>: device type, app version, browser, IP address and error
          logs, used to keep the Services working and secure.
        </p>
        <p>
          <strong className="text-slate-800">Payments</strong>: payments are handled by Razorpay. We receive the payment status and a
          reference number, never your full card, UPI or bank details.
        </p>
      </>
    ),
  },
  {
    id: "use",
    title: "How we use it",
    body: (
      <Ul>
        <li>To create and secure your account and sign you in with an OTP.</li>
        <li>To run live classes, show your timetable, recordings, notes and homework, and track your child&apos;s progress.</li>
        <li>To process payments, send receipts and handle refunds.</li>
        <li>To call or message you about your demo booking, classes, progress reports and programs that may suit your child.</li>
        <li>To answer your questions and complaints, and to improve our teaching and our app.</li>
        <li>To prevent fraud and misuse, and to meet our legal obligations.</li>
      </Ul>
    ),
  },
  {
    id: "children",
    title: "Children's privacy",
    body: (
      <>
        <p>Children&apos;s information gets extra care:</p>
        <Ul>
          <li>We collect a child&apos;s data only with the consent of the parent who creates and manages the account.</li>
          <li>We collect only what is needed for learning: a first name, class and learning activity.</li>
          <li>We do not show advertisements to children, and we do not track children for advertising or build advertising profiles.</li>
          <li>
            Other children in a class and on leaderboards see only the child&apos;s name as you entered it, so we suggest using a first
            name.
          </li>
        </Ul>
      </>
    ),
  },
  {
    id: "share",
    title: "Who we share it with",
    body: (
      <>
        <p>We never sell personal information. We share it only with:</p>
        <Ul>
          <li>
            <strong className="text-slate-800">Service providers</strong> who help us run the Services and may use the data only on our
            instructions: Razorpay (payments), our SMS provider (OTPs and class alerts), LiveKit (live class audio and video), and cloud
            hosting and storage providers, such as Amazon Web Services and MongoDB Atlas.
          </li>
          <li>
            <strong className="text-slate-800">Your child&apos;s teachers</strong>, who see the child&apos;s name, class, attendance and
            progress for their batch.
          </li>
          <li>
            <strong className="text-slate-800">Authorities</strong>, when the law requires it or to protect the safety of a child or
            others.
          </li>
        </Ul>
      </>
    ),
  },
  {
    id: "cookies",
    title: "Cookies and local storage",
    body: (
      <p>
        Our website stores a small sign-in token and your test progress in your browser so you stay signed in and do not lose answers.
        We do not use advertising cookies. You can clear this data from your browser settings at any time; you will then need to sign in
        again.
      </p>
    ),
  },
  {
    id: "security",
    title: "How we protect it",
    body: (
      <p>
        Data travels over encrypted connections (HTTPS) and is stored with reputable cloud providers. Access inside our team is limited to
        the people who need it, and admin actions are logged. Sign-in uses a one-time password sent to your phone, never a reusable password. No system is perfectly secure, so if we
        ever learn of a breach that affects you, we will tell you and the authorities as the law requires.
      </p>
    ),
  },
  {
    id: "retention",
    title: "How long we keep it",
    body: (
      <>
        <p>
          We keep your information while your account is active. When you delete your account, we delete the profile, class activity,
          doubts, test attempts and feedback linked to it.
        </p>
        <p>
          We keep payment records, with the mobile number they were made from, because Indian tax and accounting law requires it; they are
          used for nothing else. See{" "}
          <Link className="font-semibold text-orange-600 hover:underline" href="/delete-account">
            how to delete your account
          </Link>{" "}
          for the full list.
        </p>
      </>
    ),
  },
  {
    id: "rights",
    title: "Your rights and choices",
    body: (
      <>
        <p>As a parent, you can:</p>
        <Ul>
          <li>see and correct your and your child&apos;s details in the app or website profile, or by asking us;</li>
          <li>ask for a copy of the information we hold about you;</li>
          <li>withdraw consent and delete the account at any time (Profile → Delete account, or our delete account page);</li>
          <li>ask us to stop promotional calls and messages;</li>
          <li>nominate another person to act for you, and raise a complaint with our Grievance Officer.</li>
        </Ul>
        <p>
          Write to <Mail /> from, or mentioning, your registered mobile number. We will check the request comes from the account holder
          and reply within {legal.replyWithin}.
        </p>
      </>
    ),
  },
  {
    id: "changes",
    title: "Changes to this policy",
    body: (
      <p>
        We may update this policy when our Services or the law change. The date at the top shows the latest version, and we will tell you
        in the app or on the website about important changes.
      </p>
    ),
  },
  {
    id: "grievance",
    title: "Contact and Grievance Officer",
    body: (
      <>
        <p>
          For any privacy question, call <Phone /> ({legal.supportHours}) or email <Mail />.
        </p>
        <p>
          <strong className="text-slate-800">Grievance Officer:</strong> Grievance Officer, {site.name}, at <Mail />. We acknowledge a
          complaint within 24 hours and aim to resolve it within 15 days. If you are not satisfied with our answer, you may approach the
          Data Protection Board of India.
        </p>
      </>
    ),
  },
];

export default function PrivacyPage() {
  return (
    <LegalPage
      eyebrow="Legal"
      title="Privacy policy"
      intro={
        <p>
          Families trust us with their children&apos;s learning. Here is, in plain words, what we collect, why we need it, and how you
          stay in control.
        </p>
      }
      sections={sections}
    />
  );
}
