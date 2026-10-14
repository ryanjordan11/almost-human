import { useEffect, useState } from "react";

/** API base URL shown in docs/snippets; resolves to the current site after hydration. */
export function useApiBase() {
  const [base, setBase] = useState("https://<your-000labs-domain>/v1");
  useEffect(() => setBase(`${window.location.origin}/v1`), []);
  return base;
}
