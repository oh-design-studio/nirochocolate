import type { Metadata } from "next";
import {
  LegalPageShell,
  type LegalSectionItem,
} from "@/components/sections/legal/LegalPageShell";

export const metadata: Metadata = {
  title: "Shipping Policy | Niro Chocolate",
  description:
    "Shipping areas, processing times, delivery estimates, and cold-pack handling for Niro Chocolate.",
};

const SHIPPING_SECTIONS: LegalSectionItem[] = [
  {
    id: "shipping-areas",
    heading: "1. Shipping Areas",
    content: (
      <ul className="list-disc pl-5 space-y-2">
        <li>
          We currently ship{" "}
          <strong className="text-neutral-900">within India</strong> to all
          major cities, towns and rural areas.
        </li>
        <li>
          If you would like delivery to an international address, please contact
          us at{" "}
          <span className="font-medium text-neutral-900">[Contact Email]</span>{" "}
          to discuss custom shipping options (rates, customs, etc.).
        </li>
      </ul>
    ),
  },
  {
    id: "shipping-methods",
    heading: "2. Shipping Methods & Carriers",
    content: (
      <ul className="list-disc pl-5 space-y-2">
        <li>
          We partner with trusted courier services such as{" "}
          <em className="text-neutral-800">
            [Courier Names – e.g. BlueDart, Delhivery, FedEx India]
          </em>{" "}
          to ensure safe, prompt delivery.
        </li>
        <li>
          All packages are handled with care and packed to preserve freshness
          and appearance of the chocolates.
        </li>
      </ul>
    ),
  },
  {
    id: "processing-time",
    heading: "3. Order Processing Time",
    content: (
      <ul className="list-disc pl-5 space-y-2">
        <li>
          Orders are processed within{" "}
          <strong className="text-neutral-900">1-2 business days</strong>{" "}
          (excluding Sundays and public holidays) after payment confirmation.
        </li>
        <li>
          If you order late in the day, it may be processed the next business
          day.
        </li>
      </ul>
    ),
  },
  {
    id: "delivery-times",
    heading: "4. Delivery Times",
    content: (
      <>
        <div className="overflow-x-auto border border-neutral-300 bg-white/50">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-neutral-300 bg-black/[0.03] text-neutral-900">
                <th className="py-3 px-4 font-semibold">Zone</th>
                <th className="py-3 px-4 font-semibold">
                  Estimated Delivery Time
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-300">
              <tr>
                <td className="py-3 px-4">
                  Metro Cities (e.g. Mumbai, Delhi, Bangalore)
                </td>
                <td className="py-3 px-4 whitespace-nowrap">
                  2-3 business days
                </td>
              </tr>
              <tr>
                <td className="py-3 px-4">Tier-2 &amp; Tier-3 Cities</td>
                <td className="py-3 px-4 whitespace-nowrap">
                  3-5 business days
                </td>
              </tr>
              <tr>
                <td className="py-3 px-4">Remote or Rural Areas</td>
                <td className="py-3 px-4 whitespace-nowrap">
                  5-7 business days
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <ul className="list-disc pl-5 space-y-2">
          <li>
            Please note: these are estimates. Delays can occur due to weather,
            courier network disruptions, or during peak festive seasons.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "shipping-charges",
    heading: "5. Shipping Charges",
    content: (
      <ul className="list-disc pl-5 space-y-2">
        <li>
          <strong className="text-neutral-900">
            Standard Shipping depends on location.
          </strong>
        </li>
        <li>
          For remote postal codes / very rural areas, there may be an extra
          surcharge; we will inform you if that applies before dispatch.
        </li>
      </ul>
    ),
  },
  {
    id: "packaging-handling",
    heading: "6. Packaging & Handling",
    content: (
      <ul className="list-disc pl-5 space-y-2">
        <li>
          Our chocolates are packed in insulated boxes / with cold packs as
          needed (depending on season) to protect against melting and to maintain
          quality.
        </li>
        <li>Fragile packaging ensures minimal damage during transit.</li>
      </ul>
    ),
  },
  {
    id: "tracking-order",
    heading: "7. Tracking Your Order",
    content: (
      <ul className="list-disc pl-5 space-y-2">
        <li>
          Once your order is shipped, you&rsquo;ll receive a confirmation email /
          SMS with the tracking number.
        </li>
        <li>
          You can track your package via the courier&rsquo;s website or by
          contacting our support team at{" "}
          <span className="font-medium text-neutral-900">[Contact Email]</span>.
        </li>
      </ul>
    ),
  },
  {
    id: "failed-deliveries",
    heading: "8. Failed Deliveries, Returns & Re-Delivery",
    content: (
      <ul className="list-disc pl-5 space-y-2">
        <li>
          If delivery is attempted but fails (no one available to receive, wrong
          address, etc.), courier will usually attempt re-delivery. Multiple
          failed attempts or unclaimed parcels may result in return to us.
        </li>
        <li>
          If your parcel is returned due to reasons beyond your control
          (incorrect address, unavailability), we may charge for redelivery or
          additional shipping costs.
        </li>
        <li>
          Please ensure the shipping address is correct and that someone is
          present to receive the package.
        </li>
      </ul>
    ),
  },
  {
    id: "address-changes",
    heading: "9. Address Changes & Corrections",
    content: (
      <ul className="list-disc pl-5 space-y-2">
        <li>
          If you notice a mistake in your shipping address, contact us{" "}
          <em>immediately</em>. Once the order is dispatched, we cannot
          guarantee corrections, and additional charges may apply if the package
          is rerouted.
        </li>
      </ul>
    ),
  },
  {
    id: "damaged-lost",
    heading: "10. Damaged / Lost Packages",
    content: (
      <ul className="list-disc pl-5 space-y-3">
        <li className="space-y-2">
          <p>
            If your order arrives damaged (packaging broken, product melted,
            etc.), please take photos of:
          </p>
          <ol className="list-decimal pl-5 space-y-1">
            <li>The outer package</li>
            <li>The product inside</li>
            <li>Any visible defects</li>
          </ol>
          <p>
            Send these images to{" "}
            <span className="font-medium text-neutral-900">
              [Contact Email]
            </span>{" "}
            within <strong className="text-neutral-900">24 hours</strong> of
            delivery. We will arrange replacement or refund depending on the
            situation.
          </p>
        </li>
        <li>
          If a package is lost in transit (no status updates, or confirmed
          undelivered), we will initiate an investigation with the courier and
          aim to resolve it (replacement/refund) as per our discretion and in
          line with courier policies.
        </li>
      </ul>
    ),
  },
  {
    id: "seasonal-weather",
    heading: "11. Seasonal & Weather Considerations",
    content: (
      <ul className="list-disc pl-5 space-y-2">
        <li>
          Because chocolate is sensitive to heat and extreme temperatures,
          during very hot months or during heat waves, we may delay shipping or
          upgrade packaging to ensure product integrity.
        </li>
        <li>
          We reserve the right to hold shipments until conditions are suitable
          for safe transit.
        </li>
      </ul>
    ),
  },
  {
    id: "contact-us",
    heading: "12. Contact Us",
    content: (
      <>
        <p>
          If you have any questions about your order, shipping times, or anything
          else related, reach out to:
        </p>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>
            Email:{" "}
            <strong className="text-neutral-900">[Contact Email]</strong>
          </li>
          <li>
            Phone:{" "}
            <strong className="text-neutral-900">[+91 Phone Number]</strong>
          </li>
        </ul>
      </>
    ),
  },
];

export default function ShippingPolicyPage() {
  return (
    <LegalPageShell
      titlePrimary="SHIPPING"
      titleItalic="POLICY"
      subtitle="Pan-India insulated dispatch, processing schedules, and transit care for handcrafted chocolates."
      sections={SHIPPING_SECTIONS}
    />
  );
}
