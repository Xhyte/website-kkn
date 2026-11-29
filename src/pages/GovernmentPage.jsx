import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "../lib/supabase";
import { usePublishedContent } from "../lib/usePublishedContent";
import CivicLayout, { CivicEmpty } from "../components/CivicLayout";
import "./GovernmentPage.css";
import "./CivicPages.css";
const dateText = (value) => value ? new Date(value).toLocaleDateString("id-ID", { dateStyle: "long" }) : "Jadwal belum diumumkan";
export default function GovernmentPage() {
  const gov = usePublishedContent("village_government", []);
  const officials = usePublishedContent("village_officials", [], {
    order: "sort_order",
    ascending: true,
  });
  const head = gov.data[0];
  return (
    <CivicLayout
      title="Pemerintahan desa"
      lead="Informasi perangkat dan layanan pemerintahan yang telah dipublikasikan."
    >
      {head ? (
        <section className="cms-public-feature">
          {head.head_photo && (
            <img src={head.head_photo} alt={head.head_name} />
          )}
          <div>
            <p>Kepala desa</p>
            <h2>{head.head_name}</h2>
            <b>{head.head_title}</b>
            {head.welcome_message && <p>{head.welcome_message}</p>}
            {(head.term_start || head.term_end) && (
              <small>
                Periode {head.term_start || "—"} – {head.term_end || "—"}
              </small>
            )}
          </div>
        </section>
      ) : (
        <CivicEmpty message="Profil kepala desa belum dipublikasikan." />
      )}
      <h2>Perangkat desa</h2>
      {officials.data.length ? (
        <div className="cms-public-grid">
          {officials.data.map((person) => (
            <article key={person.id}>
              {person.photo_url && (
                <img src={person.photo_url} alt={person.name} />
              )}
              <h3>{person.name}</h3>
              <b>{person.position}</b>
              <p>{person.duties}</p>
            </article>
          ))}
        </div>
      ) : (
        <CivicEmpty message="Profil perangkat desa belum dipublikasikan." />
      )}
      {gov.loading && <p>Memuat konten…</p>}
    </CivicLayout>
  );
}

