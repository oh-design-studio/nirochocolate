import type { Metadata } from "next";
import {
  LegalPageShell,
  type LegalSectionItem,
} from "@/components/sections/legal/LegalPageShell";

export const metadata: Metadata = {
  title: "Privacy Policy | Niro Chocolate",
  description:
    "Privacy Policy describing how Niro Chocolate collects, uses, and protects your personal information.",
};

const PRIVACY_SECTIONS: LegalSectionItem[] = [
  {
    id: "introduction",
    heading: "Introduction",
    content: (
      <p>
        This Privacy Policy describes how{" "}
        <strong className="text-neutral-900">Niro Chocolate</strong> (
        <span className="font-medium text-neutral-900">[Website Domain]</span>,
        the &ldquo;Site&rdquo; or &ldquo;we&rdquo;) collects, uses, and
        discloses your Personal Information when you visit or make a purchase
        from the Site.
      </p>
    ),
  },
  {
    id: "collecting-personal-information",
    heading: "Collecting Personal Information",
    content: (
      <p>
        When you visit the Site, we collect certain information about your
        device, your interaction with the Site, and information necessary to
        process your purchases. We may also collect additional information if
        you contact us for customer support. In this Privacy Policy, we refer to
        any information that can uniquely identify an individual (including the
        information below) as &ldquo;Personal Information.&rdquo; See the list
        below for more information about what Personal Information we collect
        and why.
      </p>
    ),
  },
  {
    id: "device-information",
    heading: "Device Information",
    content: (
      <ul className="list-disc pl-5 space-y-2">
        <li>
          <strong className="text-neutral-900">
            Examples of Personal Information collected:
          </strong>{" "}
          version of web browser, IP address, time zone, cookie information, the
          sites or products you view, search terms, and how you interact with
          the Site.
        </li>
        <li>
          <strong className="text-neutral-900">Purpose of collection:</strong>{" "}
          to load the Site accurately for you and to perform analytics on Site
          usage to optimize our Site.
        </li>
        <li>
          <strong className="text-neutral-900">Source of collection:</strong>{" "}
          collected automatically when you access our Site using cookies, log
          files, web beacons, tags, or pixels.
        </li>
        <li>
          <strong className="text-neutral-900">
            Disclosure for a business purpose:
          </strong>{" "}
          shared with our processor{" "}
          <span className="font-medium text-neutral-900">
            [Storefront / Hosting Processor]
          </span>
          .
        </li>
      </ul>
    ),
  },
  {
    id: "order-information",
    heading: "Order Information",
    content: (
      <ul className="list-disc pl-5 space-y-2">
        <li>
          <strong className="text-neutral-900">
            Examples of Personal Information collected:
          </strong>{" "}
          name, billing address, shipping address, payment information (including
          credit card numbers), email address, and phone number.
        </li>
        <li>
          <strong className="text-neutral-900">Purpose of collection:</strong>{" "}
          to provide products or services to you to fulfill our contract,
          process payment information, arrange for shipping, provide you with
          invoices and/or order confirmations, communicate with you, screen
          orders for potential risk or fraud, and, when in line with your
          preferences, provide you with information or advertising relating to
          our products or services.
        </li>
        <li>
          <strong className="text-neutral-900">Source of collection:</strong>{" "}
          collected directly from you.
        </li>
        <li>
          <strong className="text-neutral-900">
            Disclosure for a business purpose:
          </strong>{" "}
          shared with our processor{" "}
          <span className="font-medium text-neutral-900">
            [Payment Processor – Razorpay &amp; Shipping Partners]
          </span>
          .
        </li>
      </ul>
    ),
  },
  {
    id: "customer-support",
    heading: "Customer Support Information",
    content: (
      <ul className="list-disc pl-5 space-y-2">
        <li>
          <strong className="text-neutral-900">Purpose of collection:</strong>{" "}
          to provide customer support.
        </li>
        <li>
          <strong className="text-neutral-900">Source of collection:</strong>{" "}
          collected directly from you.
        </li>
      </ul>
    ),
  },
  {
    id: "minors",
    heading: "Minors",
    content: (
      <p>
        The Site is not intended for individuals under the age of 18. We do not
        intentionally collect Personal Information from children. If you are a
        parent or guardian and believe your child has provided us with Personal
        Information, please contact us at the address below to request deletion.
      </p>
    ),
  },
  {
    id: "sharing-personal-information",
    heading: "Sharing Personal Information",
    content: (
      <>
        <p>
          We share your Personal Information with service providers to help us
          provide our services and fulfill our contracts with you, as described
          above. For example:
        </p>
        <ul className="list-disc pl-5 space-y-2">
          <li>
            We use{" "}
            <span className="font-medium text-neutral-900">
              [Storefront / Payment Processor – e.g. Razorpay]
            </span>{" "}
            to power our online store. You can read more about how{" "}
            <span className="font-medium text-neutral-900">[Processor]</span>{" "}
            uses your Personal Information here:{" "}
            <span className="font-medium text-neutral-900">
              [Processor Privacy Policy URL]
            </span>
            .
          </li>
          <li>
            We may share your Personal Information to comply with applicable
            laws and regulations, respond to subpoenas, search warrants, or other
            lawful requests for information, or to otherwise protect our rights.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "behavioural-advertising",
    heading: "Behavioural Advertising",
    content: (
      <>
        <p>
          As described above, we use your Personal Information to provide you with
          targeted advertisements or marketing communications we believe may be
          of interest to you. For example:
        </p>
        <ul className="list-disc pl-5 space-y-2">
          <li>
            We use Google Analytics to help us understand how our customers use
            the Site. You can read about Google&rsquo;s privacy practices here:{" "}
            <a
              href="https://policies.google.com/privacy?hl=en"
              target="_blank"
              rel="noopener noreferrer"
              className="underline text-neutral-900 hover:text-neutral-600"
            >
              https://policies.google.com/privacy?hl=en
            </a>
            . You can also opt out of Google Analytics here:{" "}
            <a
              href="https://tools.google.com/dlpage/gaoptout"
              target="_blank"
              rel="noopener noreferrer"
              className="underline text-neutral-900 hover:text-neutral-600"
            >
              https://tools.google.com/dlpage/gaoptout
            </a>
            .
          </li>
          <li>
            We share information about your use of the Site, your purchases, and
            your interaction with our ads on other websites with our advertising
            partners. We collect and share some of this information directly
            with our advertising partners, and in some cases through cookies or
            similar technologies (which you may consent to, depending on your
            location).
          </li>
        </ul>
        <p>
          For more information about how targeted advertising works, you can
          visit the Network Advertising Initiative&rsquo;s (&ldquo;NAI&rdquo;)
          educational page at{" "}
          <a
            href="http://www.networkadvertising.org/understanding-online-advertising/how-does-it-work"
            target="_blank"
            rel="noopener noreferrer"
            className="underline text-neutral-900 hover:text-neutral-600 break-all"
          >
            http://www.networkadvertising.org/understanding-online-advertising/how-does-it-work
          </a>
          .
        </p>
        <ul className="list-disc pl-5 space-y-2">
          <li>
            <strong className="text-neutral-900">Facebook Ads Settings:</strong>{" "}
            <a
              href="https://www.facebook.com/settings/?tab=ads"
              target="_blank"
              rel="noopener noreferrer"
              className="underline text-neutral-900 hover:text-neutral-600 break-all"
            >
              https://www.facebook.com/settings/?tab=ads
            </a>
          </li>
          <li>
            <strong className="text-neutral-900">Google Ads Settings:</strong>{" "}
            <a
              href="https://www.google.com/settings/ads/anonymous"
              target="_blank"
              rel="noopener noreferrer"
              className="underline text-neutral-900 hover:text-neutral-600 break-all"
            >
              https://www.google.com/settings/ads/anonymous
            </a>
          </li>
          <li>
            <strong className="text-neutral-900">Bing Ads Settings:</strong>{" "}
            <a
              href="https://advertise.bingads.microsoft.com/en-us/resources/policies/personalized-ads"
              target="_blank"
              rel="noopener noreferrer"
              className="underline text-neutral-900 hover:text-neutral-600 break-all"
            >
              https://advertise.bingads.microsoft.com/en-us/resources/policies/personalized-ads
            </a>
          </li>
        </ul>
        <p>
          You can also opt out of many of these services by visiting the Digital
          Advertising Alliance&rsquo;s opt-out portal at:{" "}
          <a
            href="http://optout.aboutads.info/"
            target="_blank"
            rel="noopener noreferrer"
            className="underline text-neutral-900 hover:text-neutral-600"
          >
            http://optout.aboutads.info/
          </a>
          .
        </p>
      </>
    ),
  },
  {
    id: "using-personal-information",
    heading: "Using Personal Information",
    content: (
      <p>
        We use your Personal Information to provide our services to you, which
        includes offering products for sale, processing payments, shipping and
        fulfilling your order, and keeping you up to date on new products,
        services, and offers.
      </p>
    ),
  },
  {
    id: "cookies",
    heading: "Cookies",
    content: (
      <>
        <p>
          A cookie is a small piece of information downloaded to your device when
          you visit our Site. We use a variety of cookies including functional,
          performance, advertising, and social media cookies. Cookies help
          improve your browsing experience by remembering your preferences (such
          as login and region), so you don&rsquo;t have to re-enter this
          information on subsequent visits. Cookies also provide anonymized data
          on how users interact with the Site.
        </p>
        <p>
          We use both session cookies (which last until you close your browser)
          and persistent cookies (which remain until they expire or are deleted).
          Most of our cookies expire between 30 minutes and two years from
          download.
        </p>
        <p>
          You can manage or block cookies via your browser settings, but note
          that blocking cookies may affect Site functionality and your
          experience. For guidance on managing cookies, visit{" "}
          <a
            href="https://www.allaboutcookies.org/"
            target="_blank"
            rel="noopener noreferrer"
            className="underline text-neutral-900 hover:text-neutral-600"
          >
            www.allaboutcookies.org
          </a>
          .
        </p>
        <p>
          Please note that blocking cookies may not fully prevent sharing of
          your information with third-party partners. To opt out of such uses,
          please see the &ldquo;Behavioural Advertising&rdquo; section above.
        </p>
      </>
    ),
  },
  {
    id: "do-not-track",
    heading: "Do Not Track",
    content: (
      <p>
        Currently, there is no uniform industry standard for responding to
        &ldquo;Do Not Track&rdquo; signals from browsers. Therefore, we do not
        alter our data collection or usage practices when we detect such signals.
      </p>
    ),
  },
  {
    id: "changes",
    heading: "Changes",
    content: (
      <p>
        We may update this Privacy Policy periodically to reflect changes in
        law, our practices, or operational needs. We encourage you to review
        this policy regularly.
      </p>
    ),
  },
  {
    id: "contact",
    heading: "Contact",
    content: (
      <>
        <p>
          If you have questions about our privacy practices or would like to
          make a complaint, please contact us by email or mail:
        </p>
        <p className="space-y-1">
          <span className="block">
            <strong className="text-neutral-900">Email:</strong>{" "}
            <span className="font-medium text-neutral-900">
              [Contact Email]
            </span>
          </span>
          <span className="block">
            <strong className="text-neutral-900">Mailing Address:</strong>{" "}
            <span className="font-medium text-neutral-900">
              [Niro Chocolate, Full Street Address, Maharashtra, India]
            </span>
          </span>
          <span className="block">
            <strong className="text-neutral-900">Phone:</strong>{" "}
            <span className="font-medium text-neutral-900">
              [+91 Phone Number]
            </span>
          </span>
        </p>
        <p>
          If you are dissatisfied with our response, you have the right to lodge
          a complaint with your local data protection authority.
        </p>
      </>
    ),
  },
];

export default function PrivacyPolicyPage() {
  return (
    <LegalPageShell
      titlePrimary="PRIVACY"
      titleItalic="POLICY"
      subtitle="Our commitment to your privacy is unwavering. We collect, safeguard, and use your information responsibly."
      sections={PRIVACY_SECTIONS}
    />
  );
}
