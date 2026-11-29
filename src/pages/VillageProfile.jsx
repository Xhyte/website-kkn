import { businesses, riskGeoJSON, teams, village } from "../data/site";
import { pics } from "../data/media";
import { usePublishedContent } from "../lib/usePublishedContent";
import SiteLayout from "../components/SiteLayout";
import { Demo, Eyebrow, Intro } from "../components/PagePrimitives";
import BusinessCard from "../components/BusinessCard";
import "./VillageProfile.css";
export default function VillageProfile() {
  const profiles = usePublishedContent("village_profile", []);
  const data = profiles.data[0];
  return (
    <SiteLayout>
      <Intro
        tag="Profil desa"
        title={
          <>
            Ruang yang
            <br />
            <em>punya cerita.</em>
          </>
        }
        desc="Gambaran umum, wilayah, dan potensi desa yang disiapkan bersama sumbernya."
        img={pics[2]}
      />
      <section className="wrap content">
        {data ? (
          <>
            <Demo>Data profil dipublikasikan melalui CMS.</Demo>
            <div className="columns">
              <article>
                <Eyebrow>Gambaran umum</Eyebrow>
                <h2>{data.tagline || data.name}</h2>
                <p>{data.history}</p>
                <p>{data.geography}</p>
                <blockquote>{data.vision}</blockquote>
                <Eyebrow>Potensi desa</Eyebrow>
                <p>
                  {Array.isArray(data.mission)
                    ? data.mission.join(" · ")
                    : data.mission}
                </p>
              </article>
              <aside>
                {Object.entries(data.demographics || {}).map(([key, value]) => (
                  <p key={key}>
                    <small>{key}</small>
                    <b>{String(value)}</b>
                  </p>
                ))}
                {Object.entries(data.general_info || {}).map(([key, value]) => (
                  <p key={key}>
                    <small>{key}</small>
                    <b>{String(value)}</b>
                  </p>
                ))}
              </aside>
            </div>
          </>
        ) : (
          <>
            <Demo>Nama dan data wilayah menunggu konfirmasi resmi.</Demo>
            <div className="columns">
              <article>
                <Eyebrow>Gambaran umum</Eyebrow>
                <h2>Informasi berangkat dari tempatnya.</h2>
                <p>
                  {village.description} Ruang ini disiapkan untuk cerita warga
                  dan potensi yang dikonfirmasi bersama.
                </p>
                <blockquote>
                  “Kenali tempat dari orang-orang yang menjaganya.”
                </blockquote>
                <Eyebrow>Potensi desa</Eyebrow>
                <p>Informasi ditambahkan setelah pendataan dan verifikasi.</p>
              </article>
              <aside>
                {[
                  ["Desa", village.name],
                  ["Kecamatan", village.district],
                  ["Kabupaten", village.regency],
                  ["Provinsi", village.province],
                  ["Sumber", "Menunggu verifikasi"],
                ].map(([a, b]) => (
                  <p key={a}>
                    <small>{a}</small>
                    <b>{b}</b>
                  </p>
                ))}
              </aside>
            </div>
          </>
        )}
      </section>
    </SiteLayout>
  );
}
