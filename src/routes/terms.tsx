import { createFileRoute } from "@tanstack/react-router";
import { SimpleStaticPage } from "@/components/SimpleStaticPage";

export const Route = createFileRoute("/terms")({
  head: () => ({
    meta: [
      { title: "Terms of Service — Almost Human" },
      {
        name: "description",
        content: "Terms of Service for the Almost Human API Gateway at almosthuman.org.uk.",
      },
    ],
  }),
  component: TermsPage,
});

const section = { marginTop: 36 } as const;
const h2 = { margin: "0 0 12px", fontSize: 20, fontWeight: 600, color: "#ffffff" } as const;
const h3 = { margin: "20px 0 10px", fontSize: 16, fontWeight: 600, color: "#ffffff" } as const;
const p = { margin: "0 0 12px" } as const;
const ul = { margin: "0 0 12px", paddingLeft: 22 } as const;
const li = { marginBottom: 6 } as const;

function TermsPage() {
  return (
    <SimpleStaticPage title="Terms of Service">
      <p style={p}>
        <strong style={{ color: "#fff" }}>Website:</strong>{" "}
        <a href="https://almosthuman.org.uk" style={{ color: "#fff" }}>
          https://almosthuman.org.uk
        </a>
        <br />
        <strong style={{ color: "#fff" }}>Service:</strong> Almost Human API Gateway
        <br />
        <strong style={{ color: "#fff" }}>Contact:</strong>{" "}
        <a href="mailto:admin@000labs.xyz" style={{ color: "#fff" }}>
          admin@000labs.xyz
        </a>
        <br />
        <strong style={{ color: "#fff" }}>Last updated:</strong> November 20, 2026
      </p>

      <section style={section}>
        <h2 style={h2}>1. Introduction and Acceptance</h2>
        <p style={p}>
          These Terms of Service (&quot;Terms&quot;) govern your access to and use of
          almosthuman.org.uk, its API gateway, associated applications, tools, documentation and
          related services (collectively, the &quot;Platform&quot;).
        </p>
        <p style={p}>
          The Platform is operated by Almost Human (&quot;we&quot;, &quot;us&quot; or
          &quot;our&quot;, also referred to as the &quot;Provider&quot;).
        </p>
        <p style={p}>
          By accessing or using the Platform, you agree to these Terms. If you do not agree, you
          must discontinue use of the Platform.
        </p>
        <p style={p}>
          Additional terms may apply to specific features, subscriptions or services. Where
          applicable, those terms form part of this agreement.
        </p>
        <p style={p}>
          We may update these Terms from time to time. Revised versions will be published on the
          Platform, and continued use following publication constitutes acceptance, to the extent
          permitted by applicable law.
        </p>
      </section>

      <section style={section}>
        <h2 style={h2}>2. Services Provided</h2>
        <p style={p}>
          The Platform provides an API gateway that allows users to access multiple third-party
          artificial intelligence models and services through a unified interface.
        </p>
        <p style={p}>Services may include:</p>
        <ul style={ul}>
          <li style={li}>Unified API access to supported AI models.</li>
          <li style={li}>Model selection and routing.</li>
          <li style={li}>API usage and billing management.</li>
          <li style={li}>Account and balance management.</li>
          <li style={li}>Developer tools, documentation and integrations.</li>
          <li style={li}>Additional features made available through the Platform.</li>
        </ul>
        <p style={p}>
          Available models, providers, features, pricing and technical configurations may change
          over time.
        </p>
        <h3 style={h3}>Third-Party Services</h3>
        <p style={p}>
          The Platform provides access to models and services operated by independent third-party
          providers.
        </p>
        <p style={p}>
          Your use of those services may be subject to their respective terms of service, acceptable
          use policies, privacy policies and other applicable conditions.
        </p>
        <p style={p}>
          The Provider does not own or operate every underlying model or third-party service
          accessible through the Platform and is not responsible for their independent operations,
          availability, outputs or policies, to the fullest extent permitted by applicable law.
        </p>
      </section>

      <section style={section}>
        <h2 style={h2}>3. Eligibility</h2>
        <p style={p}>
          You must have the legal capacity to enter into a binding agreement under the laws
          applicable to you.
        </p>
        <p style={p}>
          You agree not to use the Platform if doing so would violate applicable laws, regulations,
          sanctions or export restrictions.
        </p>
        <p style={p}>
          If you access the Platform on behalf of an organization, you represent that you have
          authority to bind that organization to these Terms.
        </p>
        <p style={p}>You must provide accurate account and registration information.</p>
      </section>

      <section style={section}>
        <h2 style={h2}>4. Accounts and Registration</h2>
        <p style={p}>Certain Platform features require an account.</p>
        <p style={p}>You are responsible for:</p>
        <ul style={ul}>
          <li style={li}>Maintaining accurate account information.</li>
          <li style={li}>Protecting your login credentials.</li>
          <li style={li}>Keeping your API keys confidential.</li>
          <li style={li}>All activities conducted through your account.</li>
          <li style={li}>
            Notifying the Provider of unauthorized access or suspected security breaches.
          </li>
        </ul>
        <p style={p}>
          You must not sell, rent, transfer or share account credentials in violation of applicable
          Platform rules.
        </p>
        <p style={p}>
          The Provider may restrict, suspend or terminate accounts where necessary to protect the
          Platform, its users or third parties, or where these Terms have been violated.
        </p>
      </section>

      <section style={section}>
        <h2 style={h2}>5. API Keys and Account Security</h2>
        <p style={p}>API keys and authentication credentials must be kept secure.</p>
        <p style={p}>
          You must not publish API keys in public repositories, expose them in client-side
          applications without appropriate safeguards, or otherwise make them available to
          unauthorized parties.
        </p>
        <p style={p}>
          You are responsible for usage and charges resulting from compromised credentials where
          attributable to your failure to maintain reasonable security.
        </p>
        <p style={p}>
          The Provider may revoke or restrict API keys where unauthorized use, abuse or security
          risks are identified.
        </p>
      </section>

      <section style={section}>
        <h2 style={h2}>6. Fees, Payments and Billing</h2>
        <p style={p}>Certain Platform services require payment.</p>
        <p style={p}>
          Applicable fees, subscription prices, usage charges and billing cycles will be displayed
          at the point of purchase or within the relevant billing interface.
        </p>
        <p style={p}>
          Payments are processed through supported payment service providers, including Stripe where
          applicable.
        </p>
        <p style={p}>
          You authorize the applicable payment provider to process charges associated with your
          purchases and subscriptions.
        </p>
        <p style={p}>
          You are responsible for applicable taxes, duties and other charges unless otherwise
          stated.
        </p>
        <p style={p}>
          Subscription renewals, usage-based charges, account balances and automatic payment
          arrangements will be governed by the applicable purchase terms and billing disclosures.
        </p>
        <p style={p}>
          Refunds are handled according to the applicable purchase terms and mandatory consumer
          protection laws.
        </p>
        <p style={p}>
          The Provider reserves the right to modify pricing and introduce new charges. Material
          pricing changes will be communicated through the Platform or other reasonable notification
          channels.
        </p>
      </section>

      <section style={section}>
        <h2 style={h2}>7. Acceptable Use</h2>
        <p style={p}>You agree to use the Platform lawfully and responsibly.</p>
        <p style={p}>You must not:</p>
        <ul style={ul}>
          <li style={li}>Use the Platform for unlawful activities.</li>
          <li style={li}>
            Violate applicable intellectual property, privacy or data protection rights.
          </li>
          <li style={li}>Attempt unauthorized access to systems, accounts or infrastructure.</li>
          <li style={li}>Disrupt, overload or interfere with Platform operations.</li>
          <li style={li}>Introduce malicious code, malware or harmful software.</li>
          <li style={li}>Circumvent usage limits, access controls or security measures.</li>
          <li style={li}>Abuse API endpoints or intentionally degrade service availability.</li>
          <li style={li}>Misrepresent your identity or authorization.</li>
          <li style={li}>
            Use the Platform in violation of applicable third-party model provider policies.
          </li>
        </ul>
        <p style={p}>
          You are responsible for ensuring that your use of the Platform and any content submitted
          through it complies with applicable laws.
        </p>
        <p style={p}>
          The Provider may investigate suspected violations and take reasonable measures, including
          restricting access, suspending API keys or terminating accounts.
        </p>
      </section>

      <section style={section}>
        <h2 style={h2}>8. User Content and AI-Generated Outputs</h2>
        <p style={p}>
          You retain responsibility for the prompts, files, data and other content you submit
          through the Platform (&quot;User Content&quot;).
        </p>
        <p style={p}>
          You represent that you have the necessary rights and permissions to submit such content
          and authorize its processing through the Platform and relevant third-party providers.
        </p>
        <p style={p}>
          AI-generated outputs may be inaccurate, incomplete, misleading or unsuitable for
          particular purposes.
        </p>
        <p style={p}>
          You are responsible for reviewing and evaluating outputs before relying on them,
          publishing them or using them in business-critical or consequential decisions.
        </p>
        <p style={p}>
          Ownership and permitted use of generated outputs may depend on the terms of the underlying
          model provider.
        </p>
      </section>

      <section style={section}>
        <h2 style={h2}>9. Privacy and Data Processing</h2>
        <p style={p}>
          The Provider processes information necessary to operate, maintain, secure and improve the
          Platform.
        </p>
        <p style={p}>
          This may include account information, billing information, API request metadata, usage
          information and technical logs.
        </p>
        <p style={p}>
          Requests submitted through the API gateway may be transmitted to the relevant third-party
          model providers for processing and response generation.
        </p>
        <p style={p}>
          The handling of information by those providers is subject to their applicable policies and
          terms.
        </p>
        <p style={p}>
          Additional information about data collection, use, retention and disclosure is provided in
          the Platform&apos;s Privacy Policy and Data Policy.
        </p>
      </section>

      <section style={section}>
        <h2 style={h2}>10. Availability and Service Interruptions</h2>
        <p style={p}>
          The Provider aims to maintain reliable Platform availability but does not guarantee
          uninterrupted or error-free operation.
        </p>
        <p style={p}>Services may be temporarily unavailable due to:</p>
        <ul style={ul}>
          <li style={li}>Maintenance and infrastructure upgrades.</li>
          <li style={li}>Third-party provider outages.</li>
          <li style={li}>Network or infrastructure failures.</li>
          <li style={li}>Security incidents.</li>
          <li style={li}>Regulatory or legal requirements.</li>
          <li style={li}>Circumstances beyond reasonable control.</li>
        </ul>
        <p style={p}>
          The Provider may modify, suspend or discontinue features or services where reasonably
          necessary.
        </p>
        <p style={p}>
          Where practicable, material service changes will be communicated through appropriate
          channels.
        </p>
      </section>

      <section style={section}>
        <h2 style={h2}>11. Suspension and Termination</h2>
        <p style={p}>The Provider may suspend, restrict or terminate access where:</p>
        <ul style={ul}>
          <li style={li}>These Terms are violated.</li>
          <li style={li}>Payment obligations remain outstanding.</li>
          <li style={li}>Unauthorized or abusive activity is identified.</li>
          <li style={li}>Continued access presents security, legal or operational risks.</li>
          <li style={li}>Required by applicable law or a competent authority.</li>
        </ul>
        <p style={p}>
          You may discontinue use of the Platform and request account closure through the available
          account settings or by contacting the Provider.
        </p>
        <p style={p}>Outstanding payment obligations remain payable following termination.</p>
        <p style={p}>
          The handling and deletion of account information following termination will be governed by
          the Privacy Policy and Data Policy, subject to applicable legal retention requirements.
        </p>
      </section>

      <section style={section}>
        <h2 style={h2}>12. Intellectual Property</h2>
        <p style={p}>
          The Platform, including its software, interface, branding, documentation, design and
          associated materials, is owned by or licensed to the Provider and protected by applicable
          intellectual property laws.
        </p>
        <p style={p}>
          You are granted a limited, non-exclusive, non-transferable and revocable right to access
          and use the Platform in accordance with these Terms.
        </p>
        <p style={p}>
          You may not reproduce, distribute, reverse engineer, commercially exploit or create
          derivative works of the Platform itself without prior written authorization, except where
          permitted by applicable law.
        </p>
        <p style={p}>
          Third-party models and services remain the property of their respective owners and
          licensors.
        </p>
      </section>

      <section style={section}>
        <h2 style={h2}>13. Disclaimers</h2>
        <p style={p}>
          The Platform is provided on an &quot;AS IS&quot; and &quot;AS AVAILABLE&quot; basis to the
          fullest extent permitted by applicable law.
        </p>
        <p style={p}>
          The Provider makes no warranties that the Platform will be uninterrupted, secure,
          error-free or suitable for every particular purpose.
        </p>
        <p style={p}>
          The Provider does not guarantee the accuracy, completeness or reliability of third-party
          model outputs.
        </p>
        <p style={p}>
          Nothing in these Terms excludes warranties or rights that cannot lawfully be excluded.
        </p>
      </section>

      <section style={section}>
        <h2 style={h2}>14. Limitation of Liability</h2>
        <p style={p}>
          To the fullest extent permitted by applicable law, the Provider will not be liable for
          indirect, incidental, special, consequential or punitive damages, including loss of
          profits, revenue, business opportunities, goodwill or data.
        </p>
        <p style={p}>
          The Provider is not responsible for failures, interruptions or actions attributable to
          independent third-party model providers or external services, except where liability
          cannot lawfully be excluded.
        </p>
        <p style={p}>
          To the fullest extent permitted by applicable law, the Provider&apos;s aggregate liability
          arising from the Platform or these Terms will not exceed the fees paid by you to the
          Provider during the twelve months preceding the event giving rise to the claim.
        </p>
        <p style={p}>
          Nothing in this section limits liability that cannot legally be limited or excluded.
        </p>
      </section>

      <section style={section}>
        <h2 style={h2}>15. Indemnification</h2>
        <p style={p}>
          You agree to be responsible for claims, losses and expenses arising from your unlawful use
          of the Platform, violation of these Terms, infringement of third-party rights or misuse of
          account credentials.
        </p>
        <p style={p}>This obligation applies to the extent permitted by applicable law.</p>
      </section>

      <section style={section}>
        <h2 style={h2}>16. Changes to the Platform and Terms</h2>
        <p style={p}>
          The Provider may update, modify or discontinue Platform features and services as business,
          technical, security or legal requirements evolve.
        </p>
        <p style={p}>These Terms may also be revised periodically.</p>
        <p style={p}>The current version will be made available through the Platform.</p>
      </section>

      <section style={section}>
        <h2 style={h2}>17. Governing Law and Disputes</h2>
        <p style={p}>
          These Terms are subject to the laws applicable in the jurisdiction of the Provider&apos;s
          legal establishment, without prejudice to mandatory consumer protection laws that apply to
          individual users.
        </p>
        <p style={p}>
          Disputes arising from these Terms or use of the Platform will be handled by the competent
          courts of that jurisdiction, subject to any mandatory legal rights or alternative
          dispute-resolution requirements.
        </p>
      </section>

      <section style={section}>
        <h2 style={h2}>18. General Provisions</h2>
        <p style={p}>
          If any provision of these Terms is found invalid or unenforceable, the remaining
          provisions will continue in effect.
        </p>
        <p style={p}>
          Failure to enforce any provision does not constitute a waiver of the Provider&apos;s
          rights.
        </p>
        <p style={p}>
          These Terms, together with applicable additional policies and agreements, constitute the
          agreement governing your use of the Platform.
        </p>
      </section>

      <section style={section}>
        <h2 style={h2}>19. Contact</h2>
        <p style={p}>For questions, legal notices or requests concerning these Terms, contact:</p>
        <p style={p}>
          <strong style={{ color: "#fff" }}>Almost Human</strong>
          <br />
          Website:{" "}
          <a href="https://almosthuman.org.uk" style={{ color: "#fff" }}>
            https://almosthuman.org.uk
          </a>
          <br />
          Email:{" "}
          <a href="mailto:admin@000labs.xyz" style={{ color: "#fff" }}>
            admin@000labs.xyz
          </a>
        </p>
      </section>
    </SimpleStaticPage>
  );
}
