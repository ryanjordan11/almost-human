import { createFileRoute } from "@tanstack/react-router";
import { SimpleStaticPage } from "@/components/SimpleStaticPage";

export const Route = createFileRoute("/cookie-policy")({
  head: () => ({
    meta: [
      { title: "Cookie Policy — Almost Human" },
      {
        name: "description",
        content: "Cookie Policy for the Almost Human API Gateway at almosthuman.org.uk.",
      },
    ],
  }),
  component: CookiePolicyPage,
});

const section = { marginTop: 36 } as const;
const h2 = { margin: "0 0 12px", fontSize: 20, fontWeight: 600, color: "#ffffff" } as const;
const h3 = { margin: "20px 0 10px", fontSize: 16, fontWeight: 600, color: "#ffffff" } as const;
const p = { margin: "0 0 12px" } as const;
const ul = { margin: "0 0 12px", paddingLeft: 22 } as const;
const li = { marginBottom: 6 } as const;

function CookiePolicyPage() {
  return (
    <SimpleStaticPage title="Cookie Policy">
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
          This Cookie Policy explains how Almost Human (&quot;we&quot;, &quot;us&quot;,
          &quot;our&quot; or the &quot;Provider&quot;) uses cookies and similar technologies when
          you visit or use almosthuman.org.uk and its associated services (the
          &quot;Platform&quot;).
        </p>
        <p style={p}>
          This Policy describes the types of cookies that may be used, why they are used and how you
          can manage your preferences.
        </p>
      </section>

      <section style={section}>
        <h2 style={h2}>2. What Are Cookies?</h2>
        <p style={p}>
          Cookies are small text files stored on your device when you visit a website.
        </p>
        <p style={p}>
          They help websites remember information about your visit, maintain authenticated sessions,
          improve functionality and understand how visitors interact with services.
        </p>
        <p style={p}>
          Similar technologies may include local storage, session storage, pixels and other
          browser-based tracking technologies.
        </p>
      </section>

      <section style={section}>
        <h2 style={h2}>3. Types of Cookies We Use</h2>

        <h3 style={h3}>3.1 Essential Cookies</h3>
        <p style={p}>
          Essential cookies are necessary for the operation and security of the Platform.
        </p>
        <p style={p}>They may be used to:</p>
        <ul style={ul}>
          <li style={li}>Maintain authenticated sessions.</li>
          <li style={li}>Keep users signed in.</li>
          <li style={li}>Support account authentication.</li>
          <li style={li}>Protect against unauthorized access.</li>
          <li style={li}>Maintain security and prevent abuse.</li>
          <li style={li}>Support essential application functionality.</li>
        </ul>
        <p style={p}>
          These cookies cannot generally be disabled through the Platform without affecting its
          functionality.
        </p>

        <h3 style={h3}>3.2 Functional Cookies</h3>
        <p style={p}>Functional cookies may be used to remember user preferences and settings.</p>
        <p style={p}>They may support:</p>
        <ul style={ul}>
          <li style={li}>User interface preferences.</li>
          <li style={li}>Language settings.</li>
          <li style={li}>Session preferences.</li>
          <li style={li}>Other functionality designed to improve the user experience.</li>
        </ul>

        <h3 style={h3}>3.3 Analytics Cookies</h3>
        <p style={p}>
          Analytics cookies may be used to understand how visitors interact with the Platform.
        </p>
        <p style={p}>They may help us measure:</p>
        <ul style={ul}>
          <li style={li}>Website traffic.</li>
          <li style={li}>Page visits.</li>
          <li style={li}>Feature usage.</li>
          <li style={li}>Navigation patterns.</li>
          <li style={li}>Application performance.</li>
          <li style={li}>General usage trends.</li>
        </ul>
        <p style={p}>
          Analytics information may be processed by third-party analytics providers where
          applicable.
        </p>

        <h3 style={h3}>3.4 Third-Party Cookies</h3>
        <p style={p}>
          Third-party services integrated into the Platform may set their own cookies or use similar
          technologies.
        </p>
        <p style={p}>
          These may include payment providers, authentication services, analytics providers and
          other integrated services.
        </p>
        <p style={p}>
          For example, Stripe may use cookies and similar technologies when processing payments or
          providing payment-related functionality.
        </p>
        <p style={p}>
          The use of third-party cookies is subject to the respective third party&apos;s privacy and
          cookie policies.
        </p>
      </section>

      <section style={section}>
        <h2 style={h2}>4. How We Use Cookies</h2>
        <p style={p}>Cookies and similar technologies may be used to:</p>
        <ul style={ul}>
          <li style={li}>Operate and maintain the Platform.</li>
          <li style={li}>Authenticate users and maintain sessions.</li>
          <li style={li}>Protect accounts and Platform infrastructure.</li>
          <li style={li}>Remember user preferences.</li>
          <li style={li}>Improve application functionality.</li>
          <li style={li}>Understand Platform usage.</li>
          <li style={li}>Monitor performance and diagnose technical issues.</li>
          <li style={li}>Support integrated third-party services.</li>
        </ul>
      </section>

      <section style={section}>
        <h2 style={h2}>5. Managing Cookies</h2>
        <p style={p}>You can manage or restrict cookies through your browser settings.</p>
        <p style={p}>Most browsers allow you to:</p>
        <ul style={ul}>
          <li style={li}>View stored cookies.</li>
          <li style={li}>Delete existing cookies.</li>
          <li style={li}>Block cookies from specific websites.</li>
          <li style={li}>Block third-party cookies.</li>
          <li style={li}>Configure cookie notifications.</li>
        </ul>
        <p style={p}>
          Please note that disabling essential cookies may prevent some Platform features from
          functioning correctly, including authentication and account access.
        </p>
        <p style={p}>
          Where required by applicable law, the Platform will provide appropriate consent controls
          for non-essential cookies and similar technologies.
        </p>
      </section>

      <section style={section}>
        <h2 style={h2}>6. Cookie Retention</h2>
        <p style={p}>Cookies may be stored for different periods depending on their purpose.</p>
        <p style={p}>Session cookies generally expire when you close your browser.</p>
        <p style={p}>
          Persistent cookies may remain on your device until their expiration date or until you
          delete them manually.
        </p>
        <p style={p}>
          The retention period of third-party cookies is determined by the relevant third-party
          provider.
        </p>
      </section>

      <section style={section}>
        <h2 style={h2}>7. Changes to This Policy</h2>
        <p style={p}>
          We may update this Cookie Policy periodically to reflect changes in technology, Platform
          functionality, third-party integrations or applicable legal requirements.
        </p>
        <p style={p}>
          Updated versions will be published on the Platform with a revised last-updated date.
        </p>
      </section>

      <section style={section}>
        <h2 style={h2}>8. Contact</h2>
        <p style={p}>For questions regarding this Cookie Policy or our use of cookies, contact:</p>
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
