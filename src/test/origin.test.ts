import { describe, expect, it } from "vitest";
import { API_BASE_URL, SITE_URL, useApiBase } from "@/lib/origin";

describe("Canonical public URLs", () => {
  it("uses the production API base regardless of the preview origin", () => {
    expect(API_BASE_URL).toBe("https://api.almosthuman.org.uk/v1");
    expect(useApiBase()).toBe("https://api.almosthuman.org.uk/v1");
  });

  it("uses the production website domain", () => {
    expect(SITE_URL).toBe("https://almosthuman.org.uk");
  });
});
