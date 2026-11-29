import { riskGeoJSON } from "../data/site";
import { pics } from "../data/media";
import { usePublishedContent } from "../lib/usePublishedContent";
import SiteLayout from "../components/SiteLayout";
import { Demo, Eyebrow, Intro } from "../components/PagePrimitives";
import { MapPinned } from "lucide-react";
import "./RiskMap.css";
export default function RiskMap() {
  const layers = usePublishedContent("disaster_data", []);
  return (
    <SiteLayout>
      <Intro
        tag="Peta risiko"
        title={
          <>
            Memahami risiko
            <br />
            <em>dengan data.</em>
          </>
        }
        desc="Integrasi peta mengutamakan sumber dan verifikasi data."
        img={pics[2]}
      />
      <section className="wrap content">
        <Demo>Foto ilustrasi alam, bukan peta atau lokasi desa.</Demo>
        <div className="riskpanel">
          <div className="map-art">
            <MapPinned />
            <b>
              DATA SPASIAL
              <br />
              MENUNGGU PWK
            </b>
          </div>
          <article>
            <Eyebrow>Menunggu sumber data</Eyebrow>
            <h2>Peta belum ditampilkan.</h2>
            <p>
              {layers.data.length
                ? "Tersedia data yang bersumber resmi dan telah ditinjau."
                : "GeoJSON batas dan klasifikasi risiko belum tersedia dari tim PWK. Tidak ada batas atau tingkat risiko yang dikarang."}
            </p>
            {layers.data.map((layer) => (
              <details key={layer.id}>
                <summary>
                  {layer.title} — {layer.source_name}
                </summary>
                <p>
                  Sumber:{" "}
                  <a href={layer.source_url} target="_blank" rel="noreferrer">
                    {layer.source_url}
                  </a>
                </p>
                <small>
                  Ditinjau oleh {layer.reviewed_by} pada {layer.reviewed_at}
                </small>
              </details>
            ))}
            <ul>
              <li>GeoJSON batas resmi</li>
              <li>Layer risiko & metadata</li>
              <li>Tinjauan tim PWK</li>
            </ul>
          </article>
        </div>
        <aside>
          GeoJSON FeatureCollection · <code>src/data/site.js</code> ·{" "}
          <code>riskGeoJSON</code> · saat ini kosong (
          {riskGeoJSON.features.length} fitur).
        </aside>
      </section>
    </SiteLayout>
  );
}
