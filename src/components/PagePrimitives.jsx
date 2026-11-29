import React from "react";
export function Eyebrow({ children }) {
  return <small className="eyebrow">✳ {children}</small>;
}
export function Demo({ children = "Foto ilustrasi · bukan dokumentasi desa." }) {
  return <p className="demo">● {children}</p>;
}
export function Intro({ tag, title, desc, img }) {
  return (
    <section className="pageintro">
      <div className="wrap intro">
        <div>
          <Eyebrow>{tag}</Eyebrow>
          <h1>{title}</h1>
          <p>{desc}</p>
        </div>
        <div className="introimg">
          <img src={img} alt="Ilustrasi, bukan dokumentasi lokasi desa" />
          <small>GAMBAR ILUSTRASI</small>
        </div>
      </div>
    </section>
  );
}

export const PageBanner = Intro;
