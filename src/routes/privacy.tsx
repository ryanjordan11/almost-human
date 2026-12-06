import { createFileRoute } from "@tanstack/react-router";
import { SimpleStaticPage } from "@/components/SimpleStaticPage";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [
      { title: "Privacy Policy — Almost Human" },
      {
        name: "description",
        content: "Privacy Policy for the Almost Human API Gateway at almosthuman.org.uk.",
      },
    ],
  }),
  component: PrivacyPage,
});

const section = { marginTop: 36 } as const;
const h2 = { margin: "0 0 12px", fontSize: 20, fontWeight: 600, color: "#ffffff" } as const;
const h3 = { margin: "20px 0 10px", fontSize: 16, fontWeight: 600, color: "#ffffff" } as const;
const p = { margin: "0 0 12px" } as const;
const ul = { margin: "0 0 12px", paddingLeft: 22 } as const;
const li = { marginBottom: 6 } as const;

function PrivacyPage() {
  return (
    <SimpleStaticPage title="Privacy Policy">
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
        <h2 style={h2}>1. Introduction</h2>
        <p style={p}>
          This Privacy Policy explains how Almost Human (&quot;we&quot;, &quot;us&quot;,
          &quot;our&quot; or the &quot;Provider&quot;) collects, uses, stores, discloses and
          protects personal information when you access or use almosthuman.org.uk, its API gateway,
          applications and associated services (collectively, the &quot;Platform&quot;).
        </p>
        <p style={p}>
          We respect your privacy and are committed to handling personal information responsibly and
          transparently.
        </p>
        <p style={p}>
          By using the Platform, you acknowledge the practices described in this Privacy Policy.
        </p>
      </section>

      <section style={section}>
        <h2 style={h2}>2. Information We Collect</h2>
        <p style={p}>We may collect the following categories of information:</p>

        <h3 style={h3}>2.1 Account Information</h3>
        <p style={p}>When you register or use the Platform, we may collect:</p>
        <ul style={ul}>
          <li style={li}>Name and email address.</li>
          <li style={li}>Account credentials and authentication information.</li>
          <li style={li}>Account identifiers and preferences.</li>
          <li style={li}>Subscription and account status information.</li>
        </ul>

        <h3 style={h3}>2.2 Billing and Payment Information</h3>
        <p style={p}>
          When you purchase services, we may collect information relating to transactions,
          subscriptions, payment status and billing history.
        </p>
        <p style={p}>
          Payment processing is handled by third-party payment processors, including Stripe where
          applicable.
        </p>
        <p style={p}>
          Payment card details are processed by the relevant payment provider and are not stored
          directly on our servers unless expressly stated otherwise.
        </p>

        <h3 style={h3}>2.3 Technical and Usage Information</h3>
        <p style={p}>
          We may automatically collect technical information necessary to operate and secure the
          Platform, including:
        </p>
        <ul style={ul}>
          <li style={li}>IP addresses.</li>
          <li style={li}>Browser and device information.</li>
          <li style={li}>Access timestamps.</li>
          <li style={li}>API request metadata.</li>
          <li style={li}>Usage volumes and token consumption.</li>
          <li style={li}>Error reports and diagnostic information.</li>
          <li style={li}>Authentication and security events.</li>
          <li style={li}>Service performance information.</li>
        </ul>

        <h3 style={h3}>2.4 API Requests and Content</h3>
        <p style={p}>When you submit requests through the API gateway, information may include:</p>
        <ul style={ul}>
          <li style={li}>Prompts and input content.</li>
          <li style={li}>Files or other data submitted with requests.</li>
          <li style={li}>Generated responses.</li>
          <li style={li}>Selected model and provider information.</li>
          <li style={li}>Request identifiers and associated metadata.</li>
        </ul>
        <p style={p}>
          This information is processed to route requests to the selected third-party model provider
          and return responses.
        </p>
        <p style={p}>
          The underlying model providers may independently process information according to their
          respective terms and privacy policies.
        </p>
      </section>

      <section style={section}>
        <h2 style={h2}>3. How We Use Information</h2>
        <p style={p}>We use collected information for purposes including:</p>
        <ul style={ul}>
          <li style={li}>Creating and maintaining user accounts.</li>
          <li style={li}>Providing and operating the Platform.</li>
          <li style={li}>Routing API requests to selected model providers.</li>
          <li style={li}>Processing payments and managing subscriptions.</li>
          <li style={li}>Calculating usage and managing account balances.</li>
          <li style={li}>Providing customer support.</li>
          <li style={li}>Communicating service updates and important notices.</li>
          <li style={li}>Detecting fraud, abuse and unauthorized access.</li>
          <li style={li}>Maintaining security and system integrity.</li>
          <li style={li}>Troubleshooting errors and improving service reliability.</li>
          <li style={li}>Complying with applicable legal obligations.</li>
        </ul>
        <p style={p}>We do not sell personal information.</p>
      </section>

      <section style={section}>
        <h2 style={h2}>4. AI Model Providers and Third-Party Services</h2>
        <p style={p}>
          The Platform provides access to third-party AI models and services through an API gateway.
        </p>
        <p style={p}>
          When you submit a request, the relevant content and metadata may be transmitted to the
          selected underlying provider for processing.
        </p>
        <p style={p}>
          Those providers operate independently and may handle submitted information under their own
          privacy policies, terms of service and data-processing practices.
        </p>
        <p style={p}>
          We do not control the independent privacy practices of third-party providers.
        </p>
        <p style={p}>
          You should review the applicable policies of the providers whose models you use before
          submitting sensitive or confidential information.
        </p>
        <p style={p}>Other third-party services may support Platform operations, including:</p>
        <ul style={ul}>
          <li style={li}>Stripe or other payment processors.</li>
          <li style={li}>Hosting and infrastructure providers.</li>
          <li style={li}>Database and authentication services.</li>
          <li style={li}>Security and monitoring services.</li>
          <li style={li}>Customer support and operational tools.</li>
        </ul>
        <p style={p}>
          These providers receive information only as necessary to perform their respective services
          or as otherwise permitted by law.
        </p>
      </section>

      <section style={section}>
        <h2 style={h2}>5. Data Sharing and Disclosure</h2>
        <p style={p}>We may disclose information in the following circumstances:</p>
        <p style={p}>
          <strong style={{ color: "#fff" }}>Service providers:</strong> To companies that help
          operate, maintain, secure and support the Platform.
        </p>
        <p style={p}>
          <strong style={{ color: "#fff" }}>AI model providers:</strong> To the third-party
          providers selected to process your API requests.
        </p>
        <p style={p}>
          <strong style={{ color: "#fff" }}>Payment providers:</strong> To process payments,
          subscriptions, refunds and billing-related activities.
        </p>
        <p style={p}>
          <strong style={{ color: "#fff" }}>Legal requirements:</strong> Where disclosure is
          required by law, regulation, court order or competent authority.
        </p>
        <p style={p}>
          <strong style={{ color: "#fff" }}>Security and protection:</strong> Where reasonably
          necessary to investigate fraud, abuse, security incidents or violations of our Terms of
          Service.
        </p>
        <p style={p}>
          <strong style={{ color: "#fff" }}>Business transfers:</strong> In connection with a
          merger, acquisition, restructuring or transfer of business assets, subject to applicable
          privacy requirements.
        </p>
        <p style={p}>We do not sell personal information to third parties.</p>
      </section>

      <section style={section}>
        <h2 style={h2}>6. Data Retention</h2>
        <p style={p}>
          We retain personal information for as long as reasonably necessary to provide the
          Platform, fulfill the purposes described in this Policy, meet legal obligations, resolve
          disputes and enforce agreements.
        </p>
        <p style={p}>
          Different categories of information may be retained for different periods depending on
          their purpose.
        </p>
        <p style={p}>
          Operational logs, billing records, security records and account information may be
          retained as necessary for service administration, financial reconciliation, fraud
          prevention and legal compliance.
        </p>
        <p style={p}>
          Information processed by third-party model providers may be subject to their own retention
          policies.
        </p>
        <p style={p}>
          When information is no longer required, we take reasonable steps to delete, anonymize or
          securely dispose of it, subject to applicable legal requirements.
        </p>
      </section>

      <section style={section}>
        <h2 style={h2}>7. Data Security</h2>
        <p style={p}>
          We implement reasonable technical and organizational safeguards designed to protect
          personal information against unauthorized access, disclosure, alteration, loss or
          destruction.
        </p>
        <p style={p}>
          These safeguards may include access controls, authentication mechanisms, encryption where
          appropriate, monitoring and security procedures.
        </p>
        <p style={p}>
          However, no internet transmission, electronic storage system or security measure can be
          guaranteed to be completely secure.
        </p>
        <p style={p}>You are responsible for protecting your account credentials and API keys.</p>
      </section>

      <section style={section}>
        <h2 style={h2}>8. International Data Transfers</h2>
        <p style={p}>
          The Platform may use service providers and AI model providers located in different
          countries.
        </p>
        <p style={p}>
          As a result, information may be transferred to and processed in jurisdictions outside your
          country of residence.
        </p>
        <p style={p}>
          Where applicable, we take reasonable steps to ensure that international transfers comply
          with relevant data protection requirements.
        </p>
        <p style={p}>
          Third-party providers may independently determine where and how their services process
          information.
        </p>
      </section>

      <section style={section}>
        <h2 style={h2}>9. Your Privacy Rights</h2>
        <p style={p}>
          Depending on your location and applicable law, you may have rights concerning your
          personal information, including:
        </p>
        <ul style={ul}>
          <li style={li}>The right to request access to personal information.</li>
          <li style={li}>The right to request correction of inaccurate information.</li>
          <li style={li}>The right to request deletion of personal information.</li>
          <li style={li}>The right to object to certain processing activities.</li>
          <li style={li}>The right to request restrictions on processing.</li>
          <li style={li}>The right to request a copy of certain information.</li>
          <li style={li}>The right to withdraw consent where processing is based on consent.</li>
          <li style={li}>
            The right to lodge a complaint with an applicable data protection authority.
          </li>
        </ul>
        <p style={p}>To exercise applicable rights, contact us using the details provided below.</p>
        <p style={p}>We may need to verify your identity before processing certain requests.</p>
        <p style={p}>
          Some information may need to be retained where required by law or necessary for legitimate
          operational purposes.
        </p>
      </section>

      <section style={section}>
        <h2 style={h2}>10. Cookies and Similar Technologies</h2>
        <p style={p}>
          The Platform may use cookies and similar technologies to maintain sessions, authenticate
          users, remember preferences, improve security and understand how the Platform is used.
        </p>
        <p style={p}>
          Third-party services integrated into the Platform may also use their own cookies or
          tracking technologies.
        </p>
        <p style={p}>Further details are provided in our Cookie Policy.</p>
        <p style={p}>
          You can manage cookies through your browser settings and any consent controls made
          available through the Platform.
        </p>
      </section>

      <section style={section}>
        <h2 style={h2}>11. Children&apos;s Privacy</h2>
        <p style={p}>
          The Platform is not intended for individuals who are not legally permitted to enter into
          binding agreements under applicable law.
        </p>
        <p style={p}>
          We do not knowingly collect personal information from children in violation of applicable
          privacy requirements.
        </p>
        <p style={p}>
          If you believe a child has provided personal information through the Platform in
          circumstances where collection is not permitted, contact us so that we can investigate and
          take appropriate action.
        </p>
      </section>

      <section style={section}>
        <h2 style={h2}>12. Third-Party Websites and Services</h2>
        <p style={p}>
          The Platform may contain links to external websites, services and applications.
        </p>
        <p style={p}>
          We are not responsible for the privacy practices, content or security of independent
          third-party websites.
        </p>
        <p style={p}>
          Your interactions with those services are governed by their respective policies and terms.
        </p>
      </section>

      <section style={section}>
        <h2 style={h2}>13. Changes to This Privacy Policy</h2>
        <p style={p}>
          We may update this Privacy Policy periodically to reflect changes in our services,
          technology, legal obligations or business practices.
        </p>
        <p style={p}>
          Updated versions will be published on the Platform with a revised effective or
          last-updated date.
        </p>
        <p style={p}>
          Where required by applicable law, we will provide additional notice or obtain consent for
          material changes.
        </p>
      </section>

      <section style={section}>
        <h2 style={h2}>14. Contact Information</h2>
        <p style={p}>
          For questions, privacy requests or concerns regarding this Privacy Policy, contact:
        </p>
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
