export type DocPage = { slug: string; title: string; description: string; method?: "GET" | "POST" };
export type DocSection = { title: string; pages: DocPage[] };

export const DOC_SECTIONS: DocSection[] = [
  {
    title: "Overview",
    pages: [
      {
        slug: "quickstart",
        title: "Quickstart",
        description: "Make your first 000 Labs API request in five minutes.",
      },
      {
        slug: "authentication",
        title: "Authentication",
        description: "Authenticate requests with your 000 Labs API key.",
      },
      {
        slug: "base-urls",
        title: "Base URLs",
        description: "The OpenAI-compatible base URL and available endpoints.",
      },
    ],
  },
  {
    title: "Endpoints",
    pages: [
      {
        slug: "chat-completions",
        title: "/v1/chat/completions",
        description: "Create a model response for a chat conversation.",
        method: "POST",
      },
      {
        slug: "models",
        title: "/v1/models",
        description: "List the models available to your API key.",
        method: "GET",
      },
    ],
  },
  {
    title: "Reference",
    pages: [
      {
        slug: "parameters",
        title: "Parameters & Schema",
        description: "Every request field with types, defaults and constraints.",
      },
      {
        slug: "streaming",
        title: "Streaming",
        description: "Receive tokens as server-sent events and parse them correctly.",
      },
      {
        slug: "errors",
        title: "Errors & Status Codes",
        description: "Error shapes, status codes and retry guidance.",
      },
      {
        slug: "limits",
        title: "Usage & Limits",
        description: "Billing, key credit limits, expiration and rate limits.",
      },
    ],
  },
  {
    title: "Integrations",
    pages: [
      {
        slug: "cursor",
        title: "Cursor",
        description: "Use 000 Labs models inside the Cursor IDE.",
      },
      {
        slug: "continue",
        title: "Continue.dev",
        description: "Configure Continue in VS Code or JetBrains.",
      },
      {
        slug: "librechat",
        title: "LibreChat",
        description: "Add 000 Labs as a custom endpoint in LibreChat.",
      },
      { slug: "open-webui", title: "Open WebUI", description: "Connect Open WebUI to 000 Labs." },
      {
        slug: "langchain",
        title: "LangChain",
        description: "Use 000 Labs with LangChain in Python and JS.",
      },
      {
        slug: "llamaindex",
        title: "LlamaIndex",
        description: "Use 000 Labs as an OpenAI-like LLM in LlamaIndex.",
      },
      {
        slug: "openai-compatible-clients",
        title: "Other OpenAI-compatible clients",
        description: "Any tool with a custom OpenAI base URL, including Ollama-style clients.",
      },
    ],
  },
  {
    title: "SDKs",
    pages: [
      {
        slug: "python",
        title: "Python",
        description: "The official OpenAI Python SDK with a custom base_url.",
      },
      {
        slug: "typescript",
        title: "Node.js / TypeScript",
        description: "The official OpenAI Node SDK with a custom baseURL.",
      },
      { slug: "go", title: "Go", description: "Use the openai-go SDK with 000 Labs." },
      { slug: "rust", title: "Rust", description: "Use async-openai with 000 Labs." },
      { slug: "curl", title: "cURL", description: "Call 000 Labs from the command line." },
    ],
  },
];

export const ALL_DOC_PAGES = DOC_SECTIONS.flatMap((s) =>
  s.pages.map((p) => ({ ...p, section: s.title })),
);
export const findDoc = (slug: string) => ALL_DOC_PAGES.find((p) => p.slug === slug);
