import type { Metadata } from "next";
import { LegalPage, Mail, Phone, Ul, type LegalSection } from "@/components/legal/LegalPage";
import { legal, site } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Refund & cancellation policy",
  description: `When and how ${site.name} refunds demo classes and paid programs, and how long a refund takes.`,
};

const rows: [string, string, string][] = [
  [
    "Full refund",
    `Within ${legal.refundDays} days of purchase, and the child has attended no more than ${legal.refundMaxClasses} live classes`,
    "100% of the amount paid",
  ],
  ["Class not held by us", "A paid demo or program class is cancelled by us and not rescheduled", "Full refund of that booking, or a new slot, as you prefer"],
  ["Charged twice / failed payment", "Money deducted but the booking failed, or you were charged twice", "100% of the extra or failed amount"],
  ["Not eligible", `After ${legal.refundDays} days, or after more than ${legal.refundMaxClasses} classes attended`, "No refund (you keep access until the batch ends)"],
];

const sections: LegalSection[] = [
  {
    id: "summary",
    title: "Refunds at a glance",
    body: (
      <>
        <p>
          We want every family to be sure before they commit. That is why every program starts with a low-cost demo class, and why paid
          programs come with a no-questions-asked refund window.
        </p>
        <div className="overflow-x-auto rounded-2xl border border-slate-200">
          <table className="w-full min-w-[560px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3 font-bold">Case</th>
                <th className="px-4 py-3 font-bold">When it applies</th>
                <th className="px-4 py-3 font-bold">Refund</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {rows.map(([a, b, c]) => (
                <tr key={a} className="align-top">
                  <td className="px-4 py-3 font-semibold text-slate-800">{a}</td>
                  <td className="px-4 py-3">{b}</td>
                  <td className="px-4 py-3">{c}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </>
    ),
  },
  {
    id: "demo",
    title: "Demo classes",
    body: (
      <Ul>
        <li>The demo class fee is a small booking amount that keeps a seat for your child.</li>
        <li>If we cancel or cannot hold the demo, we will give you a new slot or refund the full demo fee.</li>
        <li>If your child cannot attend, contact us before the class starts and we will move the booking to another slot in an open batch.</li>
        <li>Once a demo class has been held, its fee is not refundable.</li>
      </Ul>
    ),
  },
  {
    id: "programs",
    title: "Paid programs",
    body: (
      <>
        <p>
          You can cancel a paid program and get a full refund within <strong className="text-slate-800">{legal.refundDays} days of
          purchase</strong>, as long as your child has attended no more than{" "}
          <strong className="text-slate-800">{legal.refundMaxClasses} live classes</strong> in that time. No reason is needed.
        </p>
        <p>
          After that, the program cannot be refunded, because the seat in the batch, the teacher&apos;s time and the materials have been
          reserved for your child. You keep full access to classes, recordings and notes until the batch ends.
        </p>
        <p>
          If something on our side goes wrong (for example, repeated cancelled classes), write to us and we will review the case fairly,
          even after the refund window.
        </p>
      </>
    ),
  },
  {
    id: "how",
    title: "How to ask for a refund",
    body: (
      <>
        <p>
          Call <Phone /> or email <Mail /> with:
        </p>
        <Ul>
          <li>the registered mobile number;</li>
          <li>the program or demo you paid for;</li>
          <li>the payment reference (from the Razorpay receipt or your bank/UPI app), if you have it.</li>
        </Ul>
        <p>We confirm your request within {legal.replyWithin}.</p>
      </>
    ),
  },
  {
    id: "timeline",
    title: "When you get the money",
    body: (
      <p>
        Approved refunds are sent to the original payment method (the same card, UPI ID or bank account) within{" "}
        {legal.refundProcessingDays}. Your bank may take a few more days to show it. We cannot refund to a different account or in cash.
      </p>
    ),
  },
  {
    id: "changes",
    title: "Batch changes and transfers",
    body: (
      <p>
        If the batch timing no longer suits you, we will try to move your child to another open batch of the same program at no extra
        cost, subject to seats. Programs cannot be transferred to another child&apos;s account.
      </p>
    ),
  },
  {
    id: "physical",
    title: "Activity kits and physical items",
    body: (
      <p>
        Where a program includes a physical kit or book, it can be returned unused and in its original packing within 7 days of delivery.
        Kits that have been opened or used cannot be refunded.
      </p>
    ),
  },
];

export default function RefundPage() {
  return (
    <LegalPage
      eyebrow="Legal"
      title="Refund & cancellation policy"
      intro={
        <p>
          Clear, fair and simple. Here is when you can get your money back, and how quickly it reaches you.
        </p>
      }
      sections={sections}
    />
  );
}
