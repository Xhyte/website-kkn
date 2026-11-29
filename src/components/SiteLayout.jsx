import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { Asterisk, Menu, X } from "lucide-react";
const nav = [["/", "Beranda", true], ["/profil", "Profil desa"], ["/pemerintahan", "Pemerintahan"], ["/umkm", "Direktori UMKM"], ["/wisata", "Wisata desa"], ["/informasi", "Berita & informasi"], ["/peta-risiko", "Peta risiko"], ["/tentang", "Tentang KREASI"]];
function Header() {
  let [o, S] = useState(false);
  return (
    <header onKeyDown={(e) => e.key === "Escape" && S(false)}>
      <div className="head wrap">
        <Link className="logo" to="/">
          <i>
            <Asterisk />
          </i>
          <b>
            KREASI<small>Ruang · Ekonomi · Sistem Informasi</small>
          </b>
        </Link>
        <button
          className="hamb"
          type="button"
          aria-label={o ? "Tutup navigasi" : "Buka navigasi"}
          aria-expanded={o}
          aria-controls="primary-navigation"
          onClick={() => S(!o)}
        >
          {o ? <X /> : <Menu />}
        </button>
        <nav id="primary-navigation" className={o ? "open" : ""}>
          {nav.map(([u, n, e]) => (
            <NavLink key={u} end={e} to={u} onClick={() => S(false)}>
              {n}
            </NavLink>
          ))}
        </nav>
      </div>
    </header>
  );
}

export { Header };
function Footer() { return <footer><div className="wrap foot"><b>KREASI<small>Kolaborasi Ruang, Ekonomi & Sistem Informasi</small></b><p>Informasi desa yang jelas sumbernya, disusun bersama.</p><Link to="/tentang">Tentang KKN KREASI ↗</Link></div><div className="wrap footline">Data desa dan peta menunggu verifikasi sumber resmi.</div></footer>; }
export default function SiteLayout({ children }) { return <><Header /><main>{children}</main><Footer /></>; }
