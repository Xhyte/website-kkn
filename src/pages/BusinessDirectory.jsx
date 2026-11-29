import { businesses, riskGeoJSON, teams, village } from "../data/site";
import { pics } from "../data/media";
import { usePublishedContent } from "../lib/usePublishedContent";
import SiteLayout from "../components/SiteLayout";
import { Demo, Eyebrow, Intro } from "../components/PagePrimitives";
import BusinessCard from "../components/BusinessCard";
import { useState } from "react";
import { Search, Store } from "lucide-react";
import "./BusinessDirectory.css";
export default function BusinessDirectory() {
  const remote = usePublishedContent("umkm", [], {
    order: "created_at",
    limit: 100,
  });
  let [q, Q] = useState(""),
    [c, C] = useState("Semua usaha");
  const source = remote.data.map((x) => ({
    ...x,
    id: x.slug,
    name: x.name,
    category: x.category,
    products: [],
    description: x.description,
    photo: x.cover_image,
  }));
  const demoFallback = remote.loading || remote.error || !remote.data.length;
  const all = demoFallback ? businesses : source;
  const cats = ["Semua usaha", ...new Set(all.map((x) => x.category))];
  const items = all.filter(
    (x) =>
      (c === "Semua usaha" || x.category === c) &&
      `${x.name} ${x.category} ${x.products}`
        .toLowerCase()
        .includes(q.toLowerCase()),
  );
  return (
    <SiteLayout>
      <Intro
        tag="Direktori UMKM"
        title={
          <>
            Cerita usaha,
            <br />
            <em>dibuat dekat.</em>
          </>
        }
        desc="Direktori usaha yang sudah ditinjau dan dipublikasikan."
        img={pics[3]}
      />
      <section className="wrap content">
        <Demo>
          {demoFallback
            ? "Contoh usaha untuk demonstrasi tampilan; bukan data resmi desa."
            : "Data usaha dipublikasikan oleh admin."}
        </Demo>
        <label className="search">
          <Search />
          <input
            aria-label="Cari usaha"
            placeholder="Cari usaha atau produk"
            value={q}
            onChange={(e) => Q(e.target.value)}
          />
        </label>
        <div className="filters">
          {cats.map((x) => (
            <button
              className={c === x ? "sel" : ""}
              key={x}
              onClick={() => C(x)}
            >
              {x}
            </button>
          ))}
        </div>
        <p>
          {remote.loading
            ? "Memuat data…"
            : `${items.length} ${demoFallback ? "profil demonstrasi" : "usaha dipublikasikan"}`}
        </p>
        <BusinessCard items={items} />
        {!items.length && <p>Belum ada hasil. Coba kata kunci lain.</p>}
        <aside>
          <Store /> Kontak pemilik hanya ditampilkan jika ada persetujuan dan
          data publik yang disediakan.
        </aside>
      </section>
    </SiteLayout>
  );
}
