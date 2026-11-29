import test from "node:test";
import assert from "node:assert/strict";
import React from "react";
import { renderToString } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";
import { createServer } from "vite";
const vite = await createServer({
  server: { middlewareMode: true },
  appType: "custom",
});
const { default: App } = await vite.ssrLoadModule("/src/App.jsx");
test.after(async () => {
  await vite.close();
});
for (const [url, expected] of [
  ["/", "Setiap desa punya"],
  ["/profil", "Gambaran umum"],
  ["/pemerintahan", "Pemerintahan desa"],
  ["/wisata", "Wisata desa"],
  ["/informasi", "Berita desa"],
  ["/umkm", "demonstrasi"],
  ["/umkm/dapur-rimpang", "Dapur Rimpang"],
  ["/peta-risiko", "GeoJSON batas resmi"],
  ["/tentang", "Empat keahlian, satu tujuan"],
  ["/invalid", "Halaman tidak ditemukan"],
])
  test(`renders ${url}`, () => {
    const html = renderToString(
      React.createElement(
        MemoryRouter,
        { initialEntries: [url] },
        React.createElement(App),
      ),
    );
    assert.ok(html.includes(expected), `Expected ${expected}`);
  });
