import { Link } from "react-router-dom";
import SiteLayout from "../components/SiteLayout";
import "./NotFound.css";
export default function NotFound() {
  return (
    <SiteLayout>
      <section className="wrap content">
        <h1>Halaman tidak ditemukan.</h1>
        <Link to="/">Kembali ke beranda</Link>
      </section>
    </SiteLayout>
  );
}
