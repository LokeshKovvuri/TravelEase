export const travelItems = [
  { label: "Explore", path: "/explore", icon: "explore" },
  { label: "Stays", path: "/hotels", icon: "hotel" },
  { label: "Flights", path: "/flights", icon: "flight" },
  { label: "Trains", path: "/trains", icon: "train" },
  { label: "Buses", path: "/buses", icon: "bus" },
  { label: "Cabs", path: "/cabs", icon: "cab" },
  { label: "AI Planner", path: "/ai-planner", icon: "ai" },
];
export const accountItems = [
  { label: "My bookings", path: "/my-bookings", icon: "booking" },
  { label: "Wishlist", path: "/wishlist", icon: "favorite" },
  { label: "Reviews", path: "/reviews", icon: "review" },
  { label: "Profile", path: "/profile", icon: "person" },
  { label: "Offers", path: "/offers", icon: "offer" },
];
export function isActiveRoute(pathname, path) {
  if (path === "/explore") return ["/explore", "/home", "/dashboard"].includes(pathname);
  if (path === "/my-bookings" && ["/booking-details", "/booking-success", "/payment"].some((p) => pathname === p || pathname.startsWith(p + "/"))) return true;
  return pathname === path || pathname.startsWith(path + "/");
}
