import SiteLayout from "./SiteLayout";
export function CivicEmpty({ message }) { return <div className="civic-empty"><span aria-hidden="true">✳</span><h3>Informasi belum tersedia</h3><p>{message}</p></div>; }
export default function CivicLayout({ title, lead, children }) { return <SiteLayout><div className="civic-page"><section className="civic-banner"><div className="wrap"><p className="civic-kicker">Portal informasi desa</p><h1>{title}</h1><p className="civic-lead">{lead}</p></div></section><div className="wrap civic-content">{children}</div></div></SiteLayout>; }
