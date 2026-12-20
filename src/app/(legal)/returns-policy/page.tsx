import type { Metadata } from "next";
import {
  LegalPageShell,
  type LegalSectionItem,
} from "@/components/sections/legal/LegalPageShell";

export const metadata: Metadata = {
  title: "Returns Policy | Niro Chocolate",
  description:
    "Returns, replacements, and delivery guarantee policy for Niro Chocolate orders.",
};

const RETURNS_SECTIONS: LegalSectionItem[] = [
  {
    id: "quality-guarantee",
    heading: "Quality Guarantee",
    content: (
      <p>
        Your order is guaranteed to arrive in perfect condition at the shipping
        address you provide. If you are not completely satisfied with the
        quality of your order upon arrival, please contact{" "}
        <strong className="text-neutral-900">Niro Chocolate</strong> Customer
        Care within <strong className="text-neutral-900">24 hours</strong> of
        receipt, including a detailed description and photograph(s) evidencing
        your dissatisfaction, so we can assist you with a replacement or
        exchange.
      </p>
    ),
  },
  {
    id: "replacements-and-refunds",
    heading: "Replacements & Refunds",
    content: (
      <p>
        We will either reship the item or replace it with another of equal
        value. Any claims submitted without proper supporting evidence will not
        be eligible for replacement. Niro Chocolate reserves the right to limit
        replacements.{" "}
        <strong className="text-neutral-900">Refunds are not offered.</strong>
      </p>
    ),
  },
  {
    id: "address-accuracy",
    heading: "Address Accuracy & Delivery",
    content: (
      <>
        <p>
          Our guarantee applies only to orders delivered to the correct address
          as provided by the purchaser. Due to the perishable nature of our
          products, we cannot guarantee the condition of packages that require
          rerouting by the carrier. Niro Chocolate cannot be held responsible for
          the condition of orders that are not delivered on the first attempt or
          that are subject to any delivery address changes made through the
          carrier after shipping.
        </p>
        <p>
          Please ensure all orders include complete shipping details—street
          address, company name (if applicable), apartment or suite numbers—to
          help ensure proper delivery.
        </p>
      </>
    ),
  },
  {
    id: "failed-deliveries",
    heading: "Failed Deliveries & Reshipment",
    content: (
      <>
        <p>
          Niro Chocolate is not responsible for failed deliveries in cases where:
        </p>
        <ol className="list-decimal pl-5 space-y-2">
          <li>An incorrect or outdated delivery address is provided;</li>
          <li>
            The recipient is unavailable or out of town at the time of delivery;
            or
          </li>
          <li>
            No updated or corrected delivery address is provided within{" "}
            <strong className="text-neutral-900">24 hours</strong> of the first
            delivery attempt.
          </li>
        </ol>
        <p>
          Shipments returned to Niro Chocolate or requiring rerouting due to
          incorrect or incomplete address details will be subject to additional
          charges for reshipment and/or carrier re-labelling fees.
        </p>
      </>
    ),
  },
];

export default function ReturnsPolicyPage() {
  return (
    <LegalPageShell
      titlePrimary="RETURNS"
      titleItalic="POLICY"
      subtitle="Our guarantee for handcrafted chocolates, replacement eligibility, and delivery care."
      sections={RETURNS_SECTIONS}
    />
  );
}
