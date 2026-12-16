import { describe, expect, it } from "vitest";
import { paymentsEnvironmentFromToken } from "../src/lib/stripe";

describe("payments environment from the client token", () => {
  it("maps a test token to sandbox and a live token to live", () => {
    expect(paymentsEnvironmentFromToken("pk_test_abc")).toBe("sandbox");
    expect(paymentsEnvironmentFromToken("pk_live_abc")).toBe("live");
  });

  it("never falls back to live when the token is missing or unrecognized", () => {
    expect(paymentsEnvironmentFromToken(undefined)).toBeNull();
    expect(paymentsEnvironmentFromToken("")).toBeNull();
    expect(paymentsEnvironmentFromToken("sk_live_abc")).toBeNull();
  });
});
