import { Link } from "react-router-dom";
export default function BusinessCard({ items }) {
  return (
    <div className="cards">
      {items.map((x, i) => (
        <Link className="card" to={"/umkm/" + x.id} key={x.id}>
          <div>
            <img src={x.photo} alt={"Foto ilustrasi " + x.name} />
            <small>ILUSTRASI</small>
          </div>
          <label>{x.category} · DEMONSTRASI</label>
          <h3>{x.name} ↗</h3>
          <p>{x.products.join(" · ")}</p>
        </Link>
      ))}
    </div>
  );
}
