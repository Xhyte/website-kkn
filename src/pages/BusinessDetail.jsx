import { Link, useParams } from "react-router-dom";
import { businesses } from "../data/site";
import { usePublishedContent } from "../lib/usePublishedContent";
import SiteLayout from "../components/SiteLayout";
import { Demo, Eyebrow } from "../components/PagePrimitives";
import "./BusinessDetail.css";
export default function BusinessDetail() {
  const { id } = useParams(),
    remote = usePublishedContent("umkm", []);
  const live = remote.data.find((y) => y.slug === id);
  const demo = businesses.find((y) => y.id === id);
  const x = live ? { ...live, photo: live.cover_image, products: [] } : demo;
  if (!x)
    return (
      <SiteLayout>
        <section className="wrap content">
          <h1>Profil tidak ditemukan</h1>
          <Link to="/umkm">Kembali ke direktori</Link>
        </section>
      </SiteLayout>
    );
  const sample = !live;
  return (
    <SiteLayout>
      <section className="wrap content">
        <Link to="/umkm">← Semua usaha</Link>
        <Demo>
          {sample
            ? "Profil dan produk contoh; bukan data resmi atau terverifikasi."
            : "Profil usaha dipublikasikan admin."}
        </Demo>
        <div className="columns">
          {x.photo && (
            <img src={x.photo} alt={sample ? "Ilustrasi " + x.name : x.name} />
          )}
          <article>
            <Eyebrow>{x.category}</Eyebrow>
            <h1>{x.name}</h1>
            <p>{x.description}</p>
            {x.address && <p>{x.address}</p>}
            <p>Kontak pemilik tidak tersedia untuk publik.</p>
          </article>
        </div>
        {live ? (
          <PublishedProducts umkmId={live.id} />
        ) : (
          <>
            <h2>Contoh katalog</h2>
            {x.products.map((p) => (
              <p className="product" key={p}>
                {p} · DEMONSTRASI
              </p>
            ))}
          </>
        )}
      </section>
    </SiteLayout>
  );
}
function PublishedProducts({ umkmId }) {
  const products = usePublishedContent("products", [], {
    order: "created_at",
    limit: 100,
  });
  const rows = products.data.filter((x) => x.umkm_id === umkmId);
  return (
    <>
      <h2>Produk</h2>
      {rows.length ? (
        rows.map((item) => (
          <article className="product-live" key={item.id}>
            {item.photo_url && <img src={item.photo_url} alt={item.name} />}
            <b>{item.name}</b>
            <p>{item.description}</p>
            {item.price != null && (
              <small>
                {item.currency} {Number(item.price).toLocaleString("id-ID")}
              </small>
            )}
          </article>
        ))
      ) : (
        <p>Belum ada produk yang dipublikasikan.</p>
      )}
    </>
  );
}
