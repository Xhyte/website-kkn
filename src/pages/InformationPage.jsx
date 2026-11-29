import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "../lib/supabase";
import { usePublishedContent } from "../lib/usePublishedContent";
import CivicLayout, { CivicEmpty } from "../components/CivicLayout";
import "./InformationPage.css";
import "./CivicPages.css";
const dateText = (value) => value ? new Date(value).toLocaleDateString("id-ID", { dateStyle: "long" }) : "Jadwal belum diumumkan";
export default function InformationPage() {
  const news = usePublishedContent("news", [], {
    order: "published_at",
    limit: 50,
  });
  const announcements = usePublishedContent("announcements", [], {
    order: "starts_at",
    limit: 50,
  });
  const events = usePublishedContent("events", [], {
    order: "starts_at",
    ascending: true,
    limit: 50,
  });
  const docs = usePublishedContent("public_documents", [], {
    order: "published_at",
    limit: 50,
  });
  return (
    <CivicLayout
      title="Berita & informasi"
      lead="Berita, pengumuman, agenda, dan dokumen yang diterbitkan pemerintah desa."
    >
      <section>
        <h2>Pengumuman</h2>
        {announcements.data.length ? (
          <div className="cms-public-list">
            {announcements.data.map((x) => (
              <article key={x.id}>
                <h3>{x.title}</h3>
                <p>{x.body}</p>
                <small>
                  {dateText(x.starts_at)}
                  {x.ends_at ? ` — ${dateText(x.ends_at)}` : ""}
                </small>
              </article>
            ))}
          </div>
        ) : (
          <CivicEmpty message="Belum ada pengumuman yang dipublikasikan." />
        )}
      </section>
      <section>
        <h2>Agenda kegiatan</h2>
        {events.data.length ? (
          <div className="cms-public-list">
            {events.data.map((x) => (
              <article key={x.id}>
                <h3>{x.title}</h3>
                <p>{x.description}</p>
                <small>
                  {dateText(x.starts_at)}
                  {x.location_text ? ` · ${x.location_text}` : ""}
                </small>
              </article>
            ))}
          </div>
        ) : (
          <CivicEmpty message="Belum ada agenda yang dipublikasikan." />
        )}
      </section>
      <section>
        <h2>Berita desa</h2>
        {news.data.length ? (
          <div className="cms-public-grid">
            {news.data.map((x) => (
              <article key={x.id}>
                {x.cover_image && <img src={x.cover_image} alt={x.title} />}
                <small>{x.category}</small>
                <h3>{x.title}</h3>
                <p>{x.excerpt}</p>
                <time>{dateText(x.published_at)}</time>
              </article>
            ))}
          </div>
        ) : (
          <CivicEmpty message="Belum ada berita yang dipublikasikan." />
        )}
      </section>
      <section>
        <h2>Dokumen publik</h2>
        {docs.data.length ? (
          <div className="cms-public-list">
            {docs.data.map((x) => (
              <article key={x.id}>
                <h3>{x.title}</h3>
                <p>{x.description}</p>
                <small>{x.category}</small>
                <DocumentLink path={x.file_url} />
              </article>
            ))}
          </div>
        ) : (
          <CivicEmpty message="Belum ada dokumen publik yang dipublikasikan." />
        )}
      </section>
    </CivicLayout>
  );
}

