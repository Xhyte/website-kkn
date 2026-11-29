import { teams } from "../data/site";
import { pics } from "../data/media";
import SiteLayout from "../components/SiteLayout";
import { Eyebrow, Intro } from "../components/PagePrimitives";
import "./AboutKreasi.css";
export default function AboutKreasi() {
  return (
    <SiteLayout>
      <Intro
        tag="Tentang KREASI"
        title={
          <>
            Membangun ruang
            <br />
            <em>untuk tumbuh.</em>
          </>
        }
        desc="Kolaborasi Ruang, Ekonomi, dan Sistem Informasi; inisiatif lintas disiplin mahasiswa KKN."
        img={pics[3]}
      />
      <section className="wrap content">
        <blockquote className="bigquote">
          Informasi desa bermakna saat{" "}
          <em>ruang, usaha, teknologi, dan cerita</em> disusun bersama.
        </blockquote>
        <Eyebrow>Empat keahlian, satu tujuan</Eyebrow>
        <div className="team">
          {teams.map((x, i) => (
            <article key={x}>
              <small>0{i + 1}</small>
              <h3>{x}</h3>
              <p>
                {
                  [
                    "Membaca ruang dan data spasial.",
                    "Menyusun potensi usaha lokal.",
                    "Membangun sistem mudah digunakan.",
                    "Menyampaikan dengan bahasa visual.",
                  ][i]
                }
              </p>
            </article>
          ))}
        </div>
        <h2>Jelas sumbernya. Jujur statusnya.</h2>
      </section>
    </SiteLayout>
  );
}
