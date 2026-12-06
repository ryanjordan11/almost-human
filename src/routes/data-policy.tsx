import { createFileRoute } from "@tanstack/react-router";
import { SimpleStaticPage } from "@/components/SimpleStaticPage";

export const Route = createFileRoute("/data-policy")({
  head: () => ({
    meta: [
      { title: "Data Policy — Almost Human" },
      {
        name: "description",
        content: "Data Policy for the Almost Human API Gateway at almosthuman.org.uk.",
      },
    ],
  }),
  component: DataPolicyPage,
});

const section = { marginTop: 36 } as const;
const h2 = { margin: "0 0 12px", fontSize: 20, fontWeight: 600, color: "#ffffff" } as const;
const p = { margin: "0 0 12px" } as const;
const ul = { margin: "0 0 12px", paddingLeft: 22 } as const;
const li = { marginBottom: 6 } as const;

function DataPolicyPage() {
  return (
    <SimpleStaticPage title="Data Policy">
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
          This Data Policy explains how Almost Human (&quot;we&quot;, &quot;us&quot;,
          &quot;our&quot; or the &quot;Provider&quot;) processes information submitted through the
          Platform and its API gateway.
        </p>
        <p style={p}>
          The Platform provides access to third-party artificial intelligence models and services
          through a unified API gateway.
        </p>
      </section>

      <section style={section}>
        <h2 style={h2}>2. Data Submitted Through the API</h2>
        <p style={p}>Information submitted through the API may include:</p>
        <ul style={ul}>
          <li style={li}>Prompts and instructions.</li>
          <li style={li}>Text, images, files and other input content.</li>
          <li style={li}>Generated responses.</li>
          <li style={li}>Model and provider selections.</li>
          <li style={li}>Request parameters and configuration settings.</li>
          <li style={li}>Metadata associated with API requests.</li>
        </ul>
      </section>

      <section style={section}>
        <h2 style={h2}>3. Request Routing and Processing</h2>
        <p style={p}>
          When you submit an API request, the Platform processes the request and routes it to the
          relevant third-party model provider.
        </p>
        <p style={p}>
          The selected provider processes the request and returns a response through the gateway.
        </p>
        <p style={p}>
          Information may be transmitted to infrastructure operated by third-party providers.
        </p>
      </section>

      <section style={section}>
        <h2 style={h2}>4. Third-Party Provider Data Handling</h2>
        <p style={p}>
          Third-party AI model providers may process submitted information according to their own
          terms, privacy policies and data retention practices.
        </p>
        <p style={p}>These practices may differ between providers and models.</p>
        <p style={p}>
          You are responsible for reviewing applicable provider policies before submitting
          confidential, sensitive or regulated information.
        </p>
      </section>

      <section style={section}>
        <h2 style={h2}>5. Data Storage and Retention</h2>
        <p style={p}>
          The Platform may process and retain information necessary for service operation,
          including:
        </p>
        <ul style={ul}>
          <li style={li}>API request metadata.</li>
          <li style={li}>Usage and billing records.</li>
          <li style={li}>Account and authentication information.</li>
          <li style={li}>Security and diagnostic logs.</li>
          <li style={li}>Error and performance information.</li>
        </ul>
        <p style={p}>
          Retention periods may vary according to the type of information and operational
          requirements.
        </p>
        <p style={p}>
          Information is retained only as necessary for the relevant operational, security, billing
          and legal purposes, subject to applicable requirements.
        </p>
      </section>

      <section style={section}>
        <h2 style={h2}>6. Data Usage</h2>
        <p style={p}>Information processed through the Platform may be used to:</p>
        <ul style={ul}>
          <li style={li}>Route API requests.</li>
          <li style={li}>Return model responses.</li>
          <li style={li}>Calculate usage and billing.</li>
          <li style={li}>Maintain account functionality.</li>
          <li style={li}>Monitor service performance.</li>
          <li style={li}>Detect abuse and unauthorized activity.</li>
          <li style={li}>Troubleshoot technical issues.</li>
          <li style={li}>Maintain security and system integrity.</li>
        </ul>
        <p style={p}>
          The Provider does not use customer API request content to train its own AI models.
        </p>
      </section>

      <section style={section}>
        <h2 style={h2}>7. Data Sharing</h2>
        <p style={p}>Information may be shared with:</p>
        <ul style={ul}>
          <li style={li}>The selected third-party AI model provider.</li>
          <li style={li}>Infrastructure and hosting providers.</li>
          <li style={li}>Payment processors.</li>
          <li style={li}>Authentication and security providers.</li>
          <li style={li}>Other service providers necessary to operate the Platform.</li>
          <li style={li}>Competent authorities where legally required.</li>
        </ul>
        <p style={p}>
          Information is shared only as necessary for the relevant service, operational or legal
          purpose.
        </p>
      </section>

      <section style={section}>
        <h2 style={h2}>8. Data Security</h2>
        <p style={p}>
          The Provider implements reasonable technical and organizational safeguards designed to
          protect information against unauthorized access, loss, alteration or disclosure.
        </p>
        <p style={p}>
          Users are responsible for securing their accounts, credentials and API keys.
        </p>
        <p style={p}>
          No system or method of electronic transmission can be guaranteed to be completely secure.
        </p>
      </section>

      <section style={section}>
        <h2 style={h2}>9. User Responsibilities</h2>
        <p style={p}>You are responsible for:</p>
        <ul style={ul}>
          <li style={li}>
            Ensuring you have the legal right to submit information through the Platform.
          </li>
          <li style={li}>Obtaining necessary permissions for personal or confidential data.</li>
          <li style={li}>Complying with applicable privacy and data protection laws.</li>
          <li style={li}>Reviewing third-party provider policies.</li>
          <li style={li}>
            Avoiding the submission of sensitive information unless you have assessed the relevant
            risks and protections.
          </li>
        </ul>
      </section>

      <section style={section}>
        <h2 style={h2}>10. Data Deletion Requests</h2>
        <p style={p}>
          You may request deletion of personal information or stored account-related data by
          contacting:
        </p>
        <p style={p}>
          <a href="mailto:admin@000labs.xyz" style={{ color: "#fff" }}>
            admin@000labs.xyz
          </a>
        </p>
        <p style={p}>
          Requests will be reviewed and handled in accordance with applicable law and legitimate
          retention requirements.
        </p>
        <p style={p}>
          Information held independently by third-party model providers must be addressed under
          their respective deletion procedures and policies.
        </p>
      </section>

      <section style={section}>
        <h2 style={h2}>11. International Processing</h2>
        <p style={p}>
          Information may be processed in countries where the Provider, infrastructure providers or
          selected AI model providers operate.
        </p>
        <p style={p}>Different jurisdictions may have different data protection requirements.</p>
        <p style={p}>
          Where applicable, reasonable safeguards will be applied to international data transfers.
        </p>
      </section>

      <section style={section}>
        <h2 style={h2}>12. Changes to This Policy</h2>
        <p style={p}>
          This Data Policy may be updated periodically to reflect changes in Platform functionality,
          infrastructure, provider integrations or legal requirements.
        </p>
        <p style={p}>Updated versions will be published on the Platform.</p>
      </section>

      <section style={section}>
        <h2 style={h2}>13. Contact</h2>
        <p style={p}>For questions or requests concerning this Data Policy:</p>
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
