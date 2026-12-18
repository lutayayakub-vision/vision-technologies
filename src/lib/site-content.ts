export const navigation = [
  { label: "Shop", to: "/shop" },
  { label: "Services", to: "/services" },
  { label: "Global Process", to: "/global-process" },
  { label: "Warranty & Trust", to: "/warranty-trust" },
  { label: "Get a Quote", to: "/quote" },
] as const;

export const services = [
  {
    slug: "smartphone-tablet-repair",
    icon: "phone",
    theme: "cyan",
    visual: "phone",
    title: "Smartphone & Tablet Repair",
    shortTitle: "Phones & Tablets",
    text: "Screens, batteries, charging ports, cameras and liquid damage for leading phone and tablet brands.",
    heroTitle: "Your everyday device, clear and reliable again.",
    heroText: "From a cracked display to unreliable charging, we isolate the fault, explain the repair path and test the essentials before your phone or tablet comes back to you.",
    turnaround: "Same-day walk-in • 24–72h express mail-in",
    warranty: "90-day international repair warranty",
    device: "Smartphone & Tablet",
    repairs: ["Cracked screens and display faults", "Battery and charging-port problems", "Camera, speaker and button issues", "Liquid-damage and power assessment"],
    checks: ["Display, touch and brightness testing", "Battery and charging checks", "Camera, audio and connection checks"],
  },
  {
    slug: "laptop-macbook-pc-repair",
    icon: "laptop",
    theme: "coral",
    visual: "laptop",
    title: "Laptop & MacBook / PC Repair",
    shortTitle: "Laptops & PCs",
    text: "Screens, keyboards, batteries, thermals, storage and performance repairs for laptops, MacBooks and PCs.",
    heroTitle: "More speed, more life, less downtime.",
    heroText: "Whether your work laptop is slowing down or your PC will not start, we match the repair to the fault and check performance before handing it back.",
    turnaround: "Same-day diagnostics • 1–3 days typical repair",
    warranty: "90-day international repair warranty",
    device: "Laptop / MacBook / PC",
    repairs: ["Screens, keyboards and trackpads", "Batteries, charging and power faults", "Storage, memory and performance upgrades", "Cooling, thermal and startup problems"],
    checks: ["Startup and operating-system checks", "Charging, battery and thermal testing", "Keyboard, ports and performance checks"],
  },
  {
    slug: "micro-soldering-logic-board",
    icon: "circuit",
    theme: "teal",
    visual: "bench",
    title: "Micro-Soldering & Logic Board",
    shortTitle: "Board-Level Repair",
    text: "Board-level diagnostics, connector repair, power faults and precision micro-soldering for complex failures.",
    heroTitle: "Precision repair at the circuit level.",
    heroText: "For devices that need more than a replacement part, our board-level path investigates connectors, power faults and damaged circuits before confirming the next step.",
    turnaround: "2–5 days typical • confirmed after diagnostics",
    warranty: "90-day warranty on the repaired circuit",
    device: "Micro-Soldering / Logic Board",
    repairs: ["Charging and data-connector repair", "Power-rail and startup fault diagnosis", "Damaged pad and component repair", "Liquid-damage board assessment"],
    checks: ["Power-draw and startup measurements", "Connector and circuit inspection", "Post-repair function and stability checks"],
  },
  {
    slug: "mail-in-express-diagnostics",
    icon: "shipping",
    theme: "gold",
    visual: "shipping",
    title: "Mail-In / Express Diagnostics",
    shortTitle: "Global Mail-In",
    text: "A clear international intake, insured shipping guidance and tracked return delivery for remote customers.",
    heroTitle: "Uganda-based expertise, wherever you are.",
    heroText: "Start with a remote quote, receive packing and insured-shipping guidance, then follow a clear repair and tracked-return process built for international customers.",
    turnaround: "24–72h express courier turnaround",
    warranty: "90-day international repair warranty",
    device: "Mail-In / Express Diagnostics",
    repairs: ["Remote device and issue assessment", "Insured mail-in packing guidance", "Express diagnostics and repair confirmation", "Tracked return-delivery coordination"],
    checks: ["Region and courier availability confirmed", "Repair scope approved before work", "Device checked before tracked return"],
  },
] as const;

export type Service = (typeof services)[number];

export function getServiceBySlug(slug: string) {
  return services.find((service) => service.slug === slug);
}

export const processSteps = [
  { n: "01", title: "Booking / Quote", text: "Tell us the device, issue, region and preferred currency. We confirm the repair path before work begins." },
  { n: "02", title: "Express Drop-Off or Insured Shipping", text: "Choose a same-day walk-in in Uganda or follow our insured mail-in packing guidance." },
  { n: "03", title: "Precision Repair & Quality Check", text: "A technician completes the repair, then tests the device and checks the work against your quote." },
  { n: "04", title: "Covered Delivery", text: "Collect in person or receive your tracked return, with warranty coverage included for the completed repair." },
] as const;

export const trustItems = [
  { title: "International Warranty Coverage", text: "Your 90-day repair coverage stays attached to the documented work, including approved mail-in repairs." },
  { title: "Global Express & Walk-In Service", text: "Based in Uganda, we offer same-day local walk-in service, express courier options and clear international timing." },
  { title: "Multi-Currency Quotes", text: "Request your quote in USD ($) by default or choose another major currency for a clearer conversation." },
] as const;

export const deviceTypes = [
  "Smartphone & Tablet",
  "Laptop / MacBook / PC",
  "Micro-Soldering / Logic Board",
  "Mail-In / Express Diagnostics",
] as const;

export const issues = [
  "Cracked or damaged screen",
  "Battery or charging problem",
  "Device will not power on",
  "Liquid or physical damage",
  "Performance, software or storage issue",
  "Other / not sure — please diagnose",
] as const;

export const regions = [
  "Uganda — walk-in / drop-off",
  "Africa — mail-in",
  "Asia-Pacific — mail-in",
  "Europe — mail-in",
  "Middle East — mail-in",
  "North America — mail-in",
  "South America — mail-in",
  "Other region — please advise",
] as const;

export const currencyCodes = ["USD", "EUR", "GBP", "CAD", "AUD", "AED", "NGN", "KES"] as const;

export const currencyNames: Record<(typeof currencyCodes)[number], string> = {
  USD: "US dollar",
  EUR: "Euro",
  GBP: "British pound",
  CAD: "Canadian dollar",
  AUD: "Australian dollar",
  AED: "UAE dirham",
  NGN: "Nigerian naira",
  KES: "Kenyan shilling",
};

export type DeviceType = (typeof deviceTypes)[number];

export function currencySymbol(currency: (typeof currencyCodes)[number]) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency })
    .formatToParts(0)
    .find((part) => part.type === "currency")?.value ?? currency;
}
