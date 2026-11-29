import { Link } from "react-router-dom";
import { businesses, riskGeoJSON, teams, village } from "../data/site";
import { pics } from "../data/media";
import { usePublishedContent } from "../lib/usePublishedContent";
import SiteLayout from "../components/SiteLayout";
import { Demo, Eyebrow, Intro } from "../components/PagePrimitives";
import BusinessCard from "../components/BusinessCard";
import { ArrowRight, ArrowUpRight, Layers3, MapPinned } from "lucide-react";
import PublicHomeContent from "../components/PublicHomeContent";
import "./Home.css";
export default function Home() {
  return (
    <SiteLayout>
      <section className="hero wrap">
        <div>
          <Eyebrow>Portal kolaborasi KKN KREASI</Eyebrow>
          <h1>
            Setiap desa punya
            <br />
            cara untuk <em>tumbuh.</em>
          </h1>
          <p>
            Kami merangkai informasi ruang, cerita usaha, dan pengetahuan lokal
            agar desa lebih dekat dikenal.
          </p>
          <Link className="button" to="/profil">
            Mulai mengenal desa <ArrowRight />
          </Link>
          <small className="trust">
            Informasi dibangun bersama sumbernya, bukan sekadar terlihat
            meyakinkan.
          </small>
        </div>
        <div className="heroimg">
          <img src={pics[0]} alt="Ilustrasi lanskap, bukan lokasi desa" />
          <span>KREASI / RUANG CERITA BERSAMA</span>
          <b>
            Ruang yang
            <br />
            dirawat bersama
          </b>
          <small>FOTO ILUSTRASI · BUKAN LOKASI DESA</small>
        </div>
      </section>
      <section className="manifesto">
        <div className="wrap">
          <small>SEBUAH CARA PANDANG</small>
          <p>
            Desa bukan sekadar titik di peta.
            <br />
            <em>Ia ruang hidup, usaha, dan cerita.</em>
          </p>
        </div>
      </section>
      <PublicHomeContent />
      <section className="story wrap">
        <img src={pics[1]} alt="Ilustrasi bentang alam, bukan lokasi desa" />
        <div>
          <Eyebrow>Dimulai dari ruang</Eyebrow>
          <h2>
            Kenali tempatnya.
            <br />
            <em>Dengar ceritanya.</em>
          </h2>
          <p>
            Profil desa menjadi awal memahami wilayah dan informasi yang berguna
            bagi warga maupun pengunjung.
          </p>
          <aside>
            <MapPinned />
            <b>
              {village.name}
              <small>{village.district} · menunggu verifikasi</small>
            </b>
          </aside>
          <Link to="/profil">Baca profil desa ↗</Link>
        </div>
      </section>
      <section className="business">
        <div className="wrap">
          <Eyebrow>Ekonomi warga</Eyebrow>
          <h2>
            Potensi lokal, <em>lebih dekat.</em>
          </h2>
          <p>
            Profil usaha di bawah merupakan demonstrasi, bukan data UMKM
            terverifikasi.
          </p>
          <BusinessCard items={businesses} />
          <Link to="/umkm">Lihat direktori UMKM ↗</Link>
        </div>
      </section>
      <section className="mapfeature wrap">
        <div className="map-art">
          <Layers3 />
          <b>
            DATA SPASIAL
            <br />
            MENUNGGU SUMBER
          </b>
        </div>
        <div>
          <Eyebrow>Informasi kebencanaan</Eyebrow>
          <h2>
            Peta yang bertanggung jawab dimulai dari <em>data yang benar.</em>
          </h2>
          <p>
            Batas wilayah dan risiko menunggu data resmi yang ditinjau tim PWK.
            Tidak ada layer rekaan.
          </p>
          <Link to="/peta-risiko">Lihat kesiapan peta ↗</Link>
        </div>
      </section>
      <section className="wrap collab">
        <div>
          <Eyebrow>Empat keahlian, satu ruang</Eyebrow>
          <h2>Kolaborasi yang menyambungkan.</h2>
        </div>
        <div className="disciplines">
          {teams.map((t, i) => (
            <article key={t}>
              <small>0{i + 1}</small>
              <b>{t}</b>
              <ArrowUpRight />
            </article>
          ))}
        </div>
      </section>
    </SiteLayout>
  );
}
