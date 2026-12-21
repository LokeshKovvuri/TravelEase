import test from "node:test";
import assert from "node:assert/strict";
import { BOOKING_PROVIDERS, getBookingProviders } from "../src/data/bookingProviders.js";

const expectedHosts = new Set([
  "www.skyscanner.co.in", "www.goindigo.in", "www.irctc.co.in", "www.redbus.in",
  "www.abhibus.com", "www.ixigo.com", "www.uber.com", "outstation.olacabs.com",
]);

test("all four booking categories have providers", () => {
  for (const type of ["flight", "train", "bus", "cab"]) {
    const matches = getBookingProviders(type);
    assert.ok(matches.length > 0, type);
    assert.ok(matches.every((provider) => provider.type === type));
  }
  assert.equal(getBookingProviders("all").length, 9);
  assert.deepEqual(getBookingProviders("unknown"), []);
});

test("provider identifiers are unique and URLs are public HTTPS links only", () => {
  assert.equal(new Set(BOOKING_PROVIDERS.map((provider) => provider.id)).size, BOOKING_PROVIDERS.length);
  for (const { url } of BOOKING_PROVIDERS) {
    const link = new URL(url);
    assert.equal(link.protocol, "https:");
    assert.ok(expectedHosts.has(link.hostname));
    assert.equal(link.username + link.password + link.search + link.hash, "");
  }
});
