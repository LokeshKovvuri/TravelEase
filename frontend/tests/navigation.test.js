import test from "node:test";
import assert from "node:assert/strict";
import { travelItems, accountItems, isActiveRoute } from "../src/components/layout/navigation.js";

test("travel and account navigation use distinct routes", () => {
  const items = [...travelItems, ...accountItems];
  assert.equal(new Set(items.map((item) => item.path)).size, items.length);
  for (const item of items) assert.equal(isActiveRoute(item.path, item.path), true);
});
test("route matching highlights nested routes and only the appropriate section", () => {
  assert.equal(isActiveRoute("/home", "/explore"), true);
  assert.equal(isActiveRoute("/hotels/42/booking", "/hotels"), true);
  assert.equal(isActiveRoute("/flights/results", "/flights"), true);
  assert.equal(isActiveRoute("/hotels-extra", "/hotels"), false);
  assert.equal(isActiveRoute("/booking-details/23", "/my-bookings"), true);
  assert.equal(isActiveRoute("/payment/23", "/my-bookings"), true);
  assert.equal(isActiveRoute("/booking-success", "/my-bookings"), true);
});
