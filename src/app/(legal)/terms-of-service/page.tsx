import type { Metadata } from "next";
import {
  LegalPageShell,
  type LegalSectionItem,
} from "@/components/sections/legal/LegalPageShell";

export const metadata: Metadata = {
  title: "Terms of Service | Niro Chocolate",
  description:
    "General Sales Terms and Conditions for purchases from Niro Chocolate in India.",
};

const TERMS_SECTIONS: LegalSectionItem[] = [
  {
    id: "applicability",
    heading: "I. Applicability of General Sales Conditions",
    content: (
      <>
        <p>
          1.1. These General Sales Terms and Conditions apply to any and all
          purchases and sales that are in any way described, mentioned,
          promoted, or listed in the catalogue for{" "}
          <strong className="text-neutral-900">Niro Chocolate</strong>{" "}
          (&ldquo;We&rdquo; or &ldquo;Us&rdquo;) for India. Any terms and
          conditions not expressly included herein are excluded. By placing an
          order, the Customer accepts these General Sales Terms and Conditions.
          Niro Chocolate reserves the right to modify these General Sales Terms
          and Conditions at any time. All new transactions with Niro Chocolate
          entered into after the effective date of any such modification shall
          be governed by the modified terms and conditions.
        </p>
        <p>
          1.2. No additional conditions introduced by any purchaser shall be
          deemed applicable unless expressly accepted in writing by an
          authorized officer of Niro Chocolate. The failure to exercise one or
          more of its rights hereunder shall not be deemed a waiver of those or
          any other rights.
        </p>
      </>
    ),
  },
  {
    id: "requests-confirmation",
    heading: "II. Requests and Confirmation",
    content: (
      <>
        <p>
          2.1. Orders may be placed Online or by telephone:{" "}
          <span className="font-medium text-neutral-900">
            [+91 Phone Number]
          </span>
          , Monday &ndash; Sunday, 10:00 AM to 6:00 PM
        </p>
        <p>
          2.2. Once an order has been placed, cancellations or changes will not
          be accepted. However, in exceptional situations, Niro Chocolate will
          try to honour requests for changes. A fee will be charged if Niro
          Chocolate is able to effect a requested change. In no event can a
          change be made once a shipment has been accepted by the shipping
          service.
        </p>
        <p>
          2.3. Each order is subject to approval by Niro Chocolate. Niro
          Chocolate reserves all rights to reject any order due to insufficient
          stock, incomplete customer information, or for any other lawful
          reason. Niro Chocolate undertakes to inform the purchaser within 2
          business days following receipt of an order if there will be a problem
          fulfilling it.
        </p>
      </>
    ),
  },
  {
    id: "prices",
    heading: "III. Prices",
    content: (
      <>
        <p>
          3.1. Unless otherwise noted, all Niro Chocolate pricing and other
          charges are stated in INR, including 18% GST. Prices are subject to
          change.
        </p>
        <p>
          3.2. Shipping charges, which are payable by the purchaser, are extra
          and vary by destination. Details are available upon request from Niro
          Chocolate.
        </p>
      </>
    ),
  },
  {
    id: "payment",
    heading: "IV. Payment at Time of Order",
    content: (
      <p>
        All purchases are subject to immediate payment by cash (dependent on
        total order value), debit or credit card, or mobile wallets (like GPay
        and Paytm).
      </p>
    ),
  },
  {
    id: "availability",
    heading: "V. Availability of Products",
    content: (
      <p>
        The catalogue lists all of the products that generally are available
        from Niro Chocolate. From time to time products may be out of stock or
        otherwise unavailable.
      </p>
    ),
  },
  {
    id: "product-shipping",
    heading: "6.1. Product Shipping",
    content: (
      <>
        <p>
          6.1.1. The accuracy of the shipping information provided by the
          purchaser is crucial for ensuring proper delivery of orders. This
          helps allow Niro Chocolate customers to enjoy Niro Chocolate products
          for the full extent of their shelf life. Niro Chocolate cannot be held
          responsible for incomplete or erroneous delivery instructions.
        </p>
        <p>
          6.1.2. After acceptance of an order, Niro Chocolate will prepare and
          forward it to the shipping service. Although Niro Chocolate can assure
          delivery to most specified locations, it is up to the purchaser to
          verify receipt with the shipping service. Failure to properly identify
          to the shipping service problems with delivery may result in the
          purchaser&rsquo;s inability to make a successful claim. Most shipping
          services require a signature upon delivery. Once the product is
          delivered according to shipping instructions, neither Niro Chocolate
          nor the shipping service can be held responsible for loss or for
          damage caused by environmental conditions.
        </p>
      </>
    ),
  },
  {
    id: "shipping-packaging-charges",
    heading: "6.2. Shipping & Packaging Charges",
    content: (
      <>
        <p>
          6.2.1. Deliveries are made on BUSINESS DAYS and for an extra charge on
          Sunday. No deliveries are made on holidays. Hand delivery is available
          only in{" "}
          <span className="font-medium text-neutral-900">
            [City – e.g. Mumbai]
          </span>
          .
        </p>
        <p>
          6.2.2. Additional packaging charges are applicable for orders to be
          delivered outside the{" "}
          <span className="font-medium text-neutral-900">
            [City – e.g. Mumbai]
          </span>{" "}
          region. Our packaging ensures that products reach you in the right
          condition for you to enjoy.
        </p>
        <p>
          6.2.3. Niro Chocolate will not be responsible for delays caused by
          events beyond its control, including strikes, natural disasters or
          terrorism. Shipping times may be longer during busy holiday/festival
          seasons (Republic Day, Rakshabandhan, Independence Day, Ganesh
          Chaturthi, Dussehra, Diwali, New Year, etc.).
        </p>
      </>
    ),
  },
  {
    id: "transfer-of-risk",
    heading: "VII. Transfer of Risk",
    content: (
      <p>
        The purchaser assumes risk of product loss or deterioration once the
        product is tendered to the delivery service.
      </p>
    ),
  },
  {
    id: "criticisms-complaints",
    heading: "VIII. Criticisms / Complaints",
    content: (
      <>
        <p>
          8.1. Niro Chocolate prides itself on the high quality of its products
          and service. If you have a criticism or a complaint, please contact us
          at once. We will work hard to resolve the issue, but need your help to
          do so. Damage claims should be clearly described in writing, dated,
          and signed.
        </p>
        <p>
          8.2. All claims must be received by Niro Chocolate within 48 hours of
          product delivery. Claims received thereafter may not be honoured.
        </p>
        <p>
          8.3. No claim will be reviewed unless accompanied by a written
          explanation of the problem, video proof as well as the damages
          occasioned thereby. After analysis of the situation, Niro Chocolate at
          its own discretion, will determine the appropriate remedy, which may
          include a refund of payment or a reshipment of product.
        </p>
        <p>
          8.4. Niro Chocolate shall not be liable for any special, indirect,
          incidental, punitive or consequential damages, including, without
          limit, loss of profit, revenue or other benefits arising from claims
          hereunder, or for claims against the purchaser by any third party.
        </p>
      </>
    ),
  },
  {
    id: "no-refund-returns",
    heading: "IX. No Refund or Returns Policy",
    content: (
      <p>
        Niro Chocolate maintains a strict no refund or return policy.
        <br />
        Once products have been delivered to the recipient, Niro Chocolate does
        not accept returns of any kind under any circumstances. Please ensure
        accuracy of your order before confirming your purchase. In cases of
        proven defects or non-conforming products, you may contact our customer
        service within 48 hours of delivery as per our complaints process
        (Section VIII).
      </p>
    ),
  },
  {
    id: "right-of-access",
    heading: "X. Right of Access and Correction",
    content: (
      <>
        <p>
          10.1. Our Privacy Policy Statement. Because of our concern with the
          protection of your private life and personal information, Niro
          Chocolate treats with the strictest confidentiality all personal
          information it receives about its customers. We will request from a
          purchaser only the information, including name, phone number, street
          and email addresses, necessary to fill and follow up on an order.
        </p>
        <p>
          10.2. Customer Communications
          <br />
          You also are encouraged to tell us how we can keep you up-to-date with
          our product line, especially seasonal specials. We would be happy to
          communicate with you, and to have you communicate with us by mail,
          email or telephone.
        </p>
        <p className="space-y-1">
          <span className="block">
            Our mailing address:{" "}
            <span className="font-medium text-neutral-900">
              [Full Business Address, Maharashtra, India]
            </span>
          </span>
          <span className="block">
            Our email address:{" "}
            <span className="font-medium text-neutral-900">[Contact Email]</span>
          </span>
          <span className="block">
            Mobile:{" "}
            <span className="font-medium text-neutral-900">
              [+91 Phone Number]
            </span>
          </span>
        </p>
      </>
    ),
  },
  {
    id: "warranty",
    heading: "XI. Warranty",
    content: (
      <>
        <p>
          11.1. Niro Chocolate guarantees the quality and freshness of its
          products for three weeks from the time they leave our boutique/factory
          in{" "}
          <span className="font-medium text-neutral-900">
            [City – e.g. Mumbai or Thane]
          </span>
          , so long as they are handled and stored as mentioned on the
          packaging.
        </p>
        <p>
          11.2. Except as set forth in this section, Niro Chocolate makes no
          express or implied representations or warranties with regard to its
          products, including any warranties as to the fitness of its products
          for a particular purpose. Any such additional warranties are hereby
          disclaimed.
        </p>
      </>
    ),
  },
  {
    id: "governing-law",
    heading: "XII. Governing Law",
    content: (
      <p>
        All of our transactions shall be governed by the laws of the State of
        Maharashtra without regard to its choice of laws provisions.
      </p>
    ),
  },
  {
    id: "no-resale",
    heading: "XIII. No Resale",
    content: (
      <p>
        Consumers agree that products purchased from Niro Chocolate are for
        personal use (including gift-giving) and shall not be resold. Thank you
        for shopping with us.
      </p>
    ),
  },
];

export default function TermsOfServicePage() {
  return (
    <LegalPageShell
      titlePrimary="TERMS OF"
      titleItalic="SERVICE"
      subtitle="General sales conditions, pricing, delivery responsibilities, and governing terms for India."
      sections={TERMS_SECTIONS}
    />
  );
}
