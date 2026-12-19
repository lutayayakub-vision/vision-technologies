export function pageMeta(title: string, description: string, image?: string) {
  const fullTitle = `${title} — Vision Technologies & Repair`;
  return { meta: [
    { title: fullTitle },
    { name: "description", content: description },
    { property: "og:title", content: fullTitle },
    { property: "og:description", content: description },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
    ...(image ? [{ property: "og:image", content: image }, { name: "twitter:image", content: image }] : []),
  ] };
}
