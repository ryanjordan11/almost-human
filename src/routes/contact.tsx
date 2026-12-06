import { createFileRoute } from "@tanstack/react-router";
import { SimpleStaticPage } from "@/components/SimpleStaticPage";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact — Almost Human" },
      { name: "description", content: "Contact Almost Human." },
    ],
  }),
  component: ContactPage,
});

function ContactPage() {
  return (
    <SimpleStaticPage title="Contact">
      <p>
        Reach us at{" "}
        <a href="mailto:hello@000labs.com" style={{ color: "#fff" }}>
          hello@000labs.com
        </a>
        .
      </p>
      <p style={{ marginTop: 16 }}>
        This page is a placeholder. A full contact form can go here later.
      </p>
    </SimpleStaticPage>
  );
}
