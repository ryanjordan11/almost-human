export type DocPage = { slug: string; title: string; description: string };
export type DocSection = { title: string; pages: DocPage[] };

export const DOC_SECTIONS: DocSection[] = [
  {
    title: "Getting Started",
    pages: [
      { slug: "quickstart", title: "Quickstart", description: "Make your first 000 Labs API request in under a minute." },
      { slug: "authentication", title: "Authentication", description: "Authenticate API requests with your 000 Labs API key." },
      { slug: "base-urls", title: "Base URLs", description: "The OpenAI-compatible base URL and available endpoints." },
    ],
  },
  {
    title: "API Reference",
    pages: [
      { slug: "chat-completions", title: "Chat Completions", description: "POST /v1/chat/completions parameters, streaming and responses." },
      { slug: "models", title: "Models", description: "GET /v1/models — list models available to your key." },
      { slug: "limits", title: "Usage & Limits", description: "Billing, rate limits and how usage is reported." },
      { slug: "errors", title: "Errors", description: "Error codes, formats and retry guidance." },
    ],
  },
  {
    title: "Client SDKs",
    pages: [
      { slug: "python", title: "Python", description: "Use the official OpenAI Python SDK with 000 Labs." },
      { slug: "typescript", title: "TypeScript", description: "Use the official OpenAI Node/TypeScript SDK with 000 Labs." },
      { slug: "curl", title: "cURL", description: "Call 000 Labs from the command line with cURL." },
    ],
  },
  {
    title: "Integration Guides",
    pages: [
      { slug: "cursor", title: "Cursor", description: "Use 000 Labs models inside the Cursor editor." },
      { slug: "open-webui", title: "Open WebUI", description: "Connect Open WebUI to 000 Labs." },
      { slug: "langchain", title: "LangChain", description: "Use 000 Labs with LangChain in Python and JS." },
    ],
  },
];

export const ALL_DOC_PAGES = DOC_SECTIONS.flatMap((s) => s.pages.map((p) => ({ ...p, section: s.title })));
export const findDoc = (slug: string) => ALL_DOC_PAGES.find((p) => p.slug === slug);
