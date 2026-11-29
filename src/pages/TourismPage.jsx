import { useEffect, useState } from "react";
import { usePublishedContent } from "../lib/usePublishedContent";
import CivicLayout, { CivicEmpty } from "../components/CivicLayout";
import "./TourismPage.css";
import "./CivicPages.css";
const dateText = (value) => value ? new Date(value).toLocaleDateString("id-ID", { dateStyle: "long" }) : "Jadwal belum diumumkan";
export default function TourismPage() {
  const tourism = usePublishedContent("tourism", [], {
    order: "created_at",
    limit: 100,
  });
  const [query, setQuery] = useState("");
  const rows = tourism.data.filter((x) =>
    `${x.name} ${x.category} ${x.description}`
      .toLowerCase()
      .includes(query.toLowerCase()),
  );
  return (
    <CivicLayout
      title="Wisata desa"
      lead="Kenali tempat dan informasi kunjungan yang sudah dikonfirmasi pengelola."
    >
      <label className="cms-public-search">
        Cari destinasi
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Nama atau kategori"
        />
      </label>
      {tourism.loading ? (
        <p>Memuat destinasi…</p>
      ) : rows.length ? (
        <div className="cms-public-grid">
          {rows.map((item) => (
            <article key={item.id}>
              {item.cover_image && (
                <img src={item.cover_image} alt={item.name} />
              )}
              <small>{item.category}</small>
              <h2>{item.name}</h2>
              <p>{item.description}</p>
              {item.location_text && <p>Lokasi: {item.location_text}</p>}
              {item.facilities?.length > 0 && (
                <p>Fasilitas: {item.facilities.join(", ")}</p>
              )}
              {item.opening_hours && <p>Jam: {item.opening_hours}</p>}
              {item.ticket_price != null && (
                <p>
                  Tiket: Rp {Number(item.ticket_price).toLocaleString("id-ID")}
                </p>
              )}
              {item.access_info && <p>Akses: {item.access_info}</p>}
              {item.latitude != null && item.longitude != null && (
                <a
                  target="_blank"
                  rel="noreferrer"
                  href={`https://www.openstreetmap.org/?mlat=${item.latitude}&mlon=${item.longitude}#map=16/${item.latitude}/${item.longitude}`}
                >
                  Buka titik peta
                </a>
              )}
            </article>
          ))}
        </div>
      ) : (
        <CivicEmpty message="Belum ada destinasi wisata yang dipublikasikan." />
      )}
    </CivicLayout>
  );
}

