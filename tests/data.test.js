import test from "node:test";
import assert from "node:assert/strict";
import { businesses, riskGeoJSON, teams, village } from "../src/data/site.js";
test("village identity remains explicit placeholders", () => {
  assert.equal(village.name, "Nama Desa");
  assert.equal(village.regency, "Nama Kabupaten");
});
test("demo businesses contain profile and product examples", () => {
  assert.equal(businesses.length, 3);
  for (const item of businesses) {
    assert.ok(item.id && item.name && item.category && item.photo);
    assert.ok(item.products.length);
    assert.match(item.description, /Contoh|demonstrasi/i);
  }
});
test("hazard dataset remains an empty GeoJSON collection", () => {
  assert.equal(riskGeoJSON.type, "FeatureCollection");
  assert.deepEqual(riskGeoJSON.features, []);
});
test("four KREASI disciplines are included", () => {
  assert.equal(teams.length, 4);
  assert.match(teams.join(" "), /Perencanaan Wilayah dan Kota/);
  assert.match(teams.join(" "), /Teknik Industri/);
  assert.match(teams.join(" "), /Teknik Informatika/);
  assert.match(teams.join(" "), /Desain Komunikasi Visual/);
});
