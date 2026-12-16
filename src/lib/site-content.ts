export const navigation = [
  { label: "Shop", href: "#shop" },
  { label: "Services", href: "#services" },
  { label: "Global Process", href: "#global-process" },
  { label: "Warranty & Trust", href: "#warranty-trust" },
  { label: "Get a Quote", href: "#quote" },
] as const;

export const services = [
  {
    icon: "phone",
    title: "Smartphone & Tablet Repair",
    text: "Screens, batteries, charging ports, cameras and liquid damage for leading phone and tablet brands.",
    turnaround: "Same-day walk-in • 24–72h express mail-in",
    warranty: "90-day international repair warranty",
    device: "Smartphone & Tablet",
  },
  {
    icon: "laptop",
    title: "Laptop & MacBook / PC Repair",
    text: "Screens, keyboards, batteries, thermals, storage and performance repairs for laptops, MacBooks and PCs.",
    turnaround: "Same-day diagnostics • 1–3 days typical repair",
    warranty: "90-day international repair warranty",
    device: "Laptop / MacBook / PC",
  },
  {
    icon: "circuit",
    title: "Micro-Soldering & Logic Board",
    text: "Board-level diagnostics, connector repair, power faults and precision micro-soldering for complex failures.",
    turnaround: "2–5 days typical • confirmed after diagnostics",
    warranty: "90-day warranty on the repaired circuit",
    device: "Micro-Soldering / Logic Board",
  },
  {
    icon: "shipping",
    title: "Mail-In / Express Diagnostics",
    text: "A clear international intake, insured shipping guidance and tracked return delivery for remote customers.",
    turnaround: "24–72h express courier turnaround",
    warranty: "90-day international repair warranty",
    device: "Mail-In / Express Diagnostics",
  },
] as const;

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
