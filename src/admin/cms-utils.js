export const statuses = ["draft", "published", "archived"];
export function normalizeStatus(value) {
  return statuses.includes(value) ? value : "draft";
}
export function makeSlug(value) {
  return String(value ?? "")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
export function pageRange(page, pageSize) {
  const p = Math.max(1, Math.floor(Number(page) || 1));
  const s = Math.max(1, Math.floor(Number(pageSize) || 20));
  return { from: (p - 1) * s, to: p * s - 1 };
}
export function buildRecordPayload({
  resourceKey,
  config,
  values,
  now = new Date().toISOString(),
}) {
  const output = {};
  const jsonFields = new Set([
    "demographics",
    "general_info",
    "structure",
    "social_links",
    "metadata",
    "geojson",
  ]);
  const arrayFields = new Set(["mission", "gallery", "facilities"]);
  const numericFields = new Set([
    "latitude",
    "longitude",
    "price",
    "ticket_price",
    "sort_order",
  ]);

  for (const field of config.fields) {
    const value = values[field.name];
    if (field.type === "private") continue;
    if (field.name === "status") {
      output.status = normalizeStatus(value);
      continue;
    }
    if (value === "" || value === undefined || value === null) continue;

    if (jsonFields.has(field.name)) {
      try {
        output[field.name] =
          typeof value === "string" ? JSON.parse(value) : value;
      } catch {
        throw new Error(`${field.label} harus berupa JSON yang valid.`);
      }
    } else if (arrayFields.has(field.name)) {
      output[field.name] = Array.isArray(value)
        ? value
        : String(value)
            .split(/\r?\n/)
            .map((item) => item.trim())
            .filter(Boolean);
    } else if (field.type === "datetime-local") {
      const date = new Date(value);
      if (Number.isNaN(date.getTime()))
        throw new Error(`${field.label} harus berupa tanggal yang valid.`);
      output[field.name] = date.toISOString();
    } else if (numericFields.has(field.name)) {
      const number = Number(value);
      if (!Number.isFinite(number))
        throw new Error(`${field.label} harus berupa angka yang valid.`);
      output[field.name] = number;
    } else {
      output[field.name] = value;
    }
  }

  if (
    config.titleField &&
    resourceKey !== "website_settings" &&
    output.slug === undefined
  ) {
    const slug = makeSlug(output[config.titleField] || "");
    if (!slug) throw new Error("Judul perlu diisi agar slug dapat dibuat.");
    output.slug = slug;
  }

  if (output.status === "published" && !values.published_at)
    output.published_at = now;
  if (output.status !== "published") output.published_at = null;

  if (
    resourceKey === "disaster_data" &&
    output.status === "published" &&
    (!values.source_url || !values.reviewed_by || !values.reviewed_at)
  ) {
    throw new Error(
      "Layer peta perlu sumber resmi yang telah ditinjau sebelum dipublikasikan.",
    );
  }
  return output;
}

export function validateUpload(file, kind = "image") {
  if (!file) return "Pilih file terlebih dahulu.";
  if (kind === "document") {
    if (file.type !== "application/pdf") return "Dokumen harus berupa PDF.";
    if (file.size > 20 * 1024 * 1024) return "Ukuran dokumen maksimal 20 MB.";
    return "";
  }
  if (
    !["image/jpeg", "image/png", "image/webp", "image/avif"].includes(file.type)
  )
    return "Foto harus JPEG, PNG, WebP, atau AVIF.";
  if (file.size > 5 * 1024 * 1024) return "Ukuran foto maksimal 5 MB.";
  return "";
}
