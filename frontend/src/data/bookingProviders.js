// Public consumer links only. No affiliate or sponsorship relationship is implied.
export const BOOKING_PROVIDERS = [
  { id: "skyscanner", type: "flight", name: "Skyscanner", description: "Compare flights from airlines and booking sites.", url: "https://www.skyscanner.co.in/flights", accent: "#46C5F8" },
  { id: "indigo", type: "flight", name: "IndiGo", description: "Check flights and fares directly with the airline.", url: "https://www.goindigo.in/flights", accent: "#9395FF" },
  { id: "irctc", type: "train", name: "IRCTC Rail Connect", description: "Check railway availability and book train tickets.", url: "https://www.irctc.co.in/nget", accent: "#FFAF72" },
  { id: "redrail", type: "train", name: "redRail", description: "Compare train services through redBus.", url: "https://www.redbus.in/railways", accent: "#F87171" },
  { id: "redbus", type: "bus", name: "redBus", description: "Search intercity bus schedules and seats.", url: "https://www.redbus.in/", accent: "#F87171" },
  { id: "abhibus", type: "bus", name: "AbhiBus", description: "Check operator schedules and seats directly.", url: "https://www.abhibus.com/bus-ticket-booking", accent: "#FBBF74" },
  { id: "ixigo-bus", type: "bus", name: "ixigo buses", description: "Compare bus options on the provider website.", url: "https://www.ixigo.com/buses", accent: "#5CC8F5" },
  { id: "uber", type: "cab", name: "Uber", description: "Check available rides and current fares.", url: "https://www.uber.com/in/en/ride/", accent: "#B9CBDB" },
  { id: "ola", type: "cab", name: "Ola Outstation", description: "Explore intercity cab options.", url: "https://outstation.olacabs.com/", accent: "#C9EA78" },
];

export function getBookingProviders(type = "all") {
  return type === "all" ? BOOKING_PROVIDERS : BOOKING_PROVIDERS.filter((provider) => provider.type === type);
}
