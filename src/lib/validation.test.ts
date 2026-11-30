import { describe, expect, it } from "vitest";
import { registrationSchema } from "./validation";

describe("registrationSchema", () => {
  it("normalizes email addresses", () => {
    const result = registrationSchema.parse({ name: "Sam User", email: " SAM@EXAMPLE.COM ", password: "long-enough-secret" });
    expect(result.email).toBe("sam@example.com");
  });

  it("rejects short passwords", () => {
    expect(registrationSchema.safeParse({ name: "Sam User", email: "sam@example.com", password: "short" }).success).toBe(false);
  });
});
