import test from "node:test";
import assert from "node:assert/strict";
import { resources, resourceGroups } from "../src/admin/resources.js";
import {
  makeSlug,
  validateUpload,
  normalizeStatus,
  pageRange,
} from "../src/admin/cms-utils.js";

test("CMS includes admin CRUD resources for every requested content area", () => {
  for (const key of [
    "village_profile",
    "village_government",
    "village_officials",
    "umkm",
    "products",
    "tourism",
    "news",
    "announcements",
    "events",
    "village_potential",
    "public_documents",
    "galleries",
    "disaster_data",
    "website_settings",
  ]) {
    assert.ok(resources[key], `Missing resource ${key}`);
    assert.ok(resources[key].fields.length, `${key} has no form fields`);
    assert.ok(resources[key].columns.length, `${key} has no table columns`);
  }
  assert.ok(resourceGroups.some((group) => group.items.includes("umkm")));
  assert.equal(
    resources.public_documents.fields.find((field) => field.name === "file_url")
      .type,
    "document",
  );
});

test("slugs are safe and deterministic", () => {
  assert.equal(
    makeSlug("Desa Alang-Alang & Budaya"),
    "desa-alang-alang-budaya",
  );
  assert.equal(makeSlug(""), "");
});

test("upload validation rejects oversize and unsupported content", () => {
  assert.equal(validateUpload({ type: "image/jpeg", size: 100 }, "image"), "");
  assert.match(
    validateUpload({ type: "image/gif", size: 100 }, "image"),
    /JPEG|PNG/,
  );
  assert.match(
    validateUpload({ type: "image/png", size: 6 * 1024 * 1024 }, "image"),
    /5 MB/,
  );
  assert.equal(
    validateUpload({ type: "application/pdf", size: 100 }, "document"),
    "",
  );
  assert.match(
    validateUpload({ type: "text/html", size: 100 }, "document"),
    /PDF/,
  );
});

test("SQL Editor migrations fail closed without overwriting Storage resources", async () => {
  const { readFile } = await import("node:fs/promises");
  const schema = await readFile(
    new URL(
      "../supabase/migrations/202611280001_cms_schema.sql",
      import.meta.url,
    ),
    "utf8",
  );
  const storage = await readFile(
    new URL("../supabase/migrations/202611280002_storage.sql", import.meta.url),
    "utf8",
  );
  for (const sql of [schema, storage]) {
    assert.match(sql, /begin;/i);
    assert.match(sql.trimEnd(), /commit;$/i);
    assert.match(sql, /raise exception/i);
  }
  assert.match(schema, /to_regclass/i);
  assert.doesNotMatch(storage, /on conflict\\s*\\(id\\)\\s*do update/i);
  assert.equal(
    (storage.match(/create policy published_documents/gi) || []).length,
    1,
  );
});

test("status defaults safely and server pagination is zero based", () => {
  assert.equal(normalizeStatus("published"), "published");
  assert.equal(normalizeStatus("unknown"), "draft");
  assert.deepEqual(pageRange(1, 20), { from: 0, to: 19 });
  assert.deepEqual(pageRange(3, 20), { from: 40, to: 59 });
});

test("CMS payload converts fields, generates slugs, and stamps publication time", async () => {
  const { buildRecordPayload } = await import("../src/admin/cms-utils.js");
  const payload = buildRecordPayload({
    resourceKey: "news",
    config: resources.news,
    values: {
      title: "Kabar Desa Baru",
      body: "Isi",
      status: "published",
      published_at: "",
    },
    now: "2026-11-28T00:00:00.000Z",
  });
  assert.equal(payload.slug, "kabar-desa-baru");
  assert.equal(payload.published_at, "2026-11-28T00:00:00.000Z");
  assert.equal(payload.status, "published");
  assert.deepEqual(
    buildRecordPayload({
      resourceKey: "tourism",
      config: resources.events,
      values: {
        title: "Bersih Desa",
        description: "Kegiatan",
        location_text: "Balai desa",
        starts_at: "2026-11-28T10:30",
        status: "draft",
      },
      now: "2026-11-28T00:00:00.000Z",
    }),
    {
      title: "Bersih Desa",
      description: "Kegiatan",
      location_text: "Balai desa",
      starts_at: "2026-11-28T10:30:00.000Z",
      slug: "bersih-desa",
      status: "draft",
      published_at: null,
    },
  );
});

test("CMS payload omits slug for singleton settings and refuses unreviewed map publication", async () => {
  const { buildRecordPayload } = await import("../src/admin/cms-utils.js");
  const settings = buildRecordPayload({
    resourceKey: "website_settings",
    config: resources.website_settings,
    values: { site_name: "KREASI", status: "draft" },
  });
  assert.equal("slug" in settings, false);
  assert.throws(
    () =>
      buildRecordPayload({
        resourceKey: "disaster_data",
        config: resources.disaster_data,
        values: {
          title: "Layer",
          status: "published",
          source_url: "",
          reviewed_by: "",
          reviewed_at: "",
        },
      }),
    /sumber resmi/,
  );
});
