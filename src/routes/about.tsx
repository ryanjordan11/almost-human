import { createFileRoute } from "@tanstack/react-router";
import { SimpleStaticPage } from "@/components/SimpleStaticPage";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About — 000 Labs" },
      { name: "description", content: "About 000 Labs." },
    ],
  }),
  component: AboutPage,
});

function AboutPage() {
  return (
    <SimpleStaticPage title="About">
      <p>
        000 Labs is an AI gateway. One API, one credit balance, and access to 1,000+ models across
        chat, coding, image, video, and audio.
      </p>
      <p style={{ marginTop: 16 }}>
        This page is a placeholder. More about the company will go here.
      </p>
    </SimpleStaticPage>
  );
}
