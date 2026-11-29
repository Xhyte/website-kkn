import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Activity,
  ArrowLeft,
  BarChart3,
  Check,
  ChevronLeft,
  ChevronRight,
  CircleAlert,
  FilePlus2,
  LogOut,
  Menu,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { supabase, supabaseConfigured } from "../lib/supabase";
import { resources, resourceGroups } from "./resources";
import { buildRecordPayload, pageRange, validateUpload } from "./cms-utils";

function Login({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const { data, error: authError } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    if (authError) {
      setError("Email atau kata sandi tidak valid.");
      setBusy(false);
      return;
    }
    const { data: admin, error: adminError } = await supabase
      .from("admin_users")
      .select("user_id,email")
      .eq("user_id", data.user.id)
      .maybeSingle();
    if (adminError || !admin) {
      await supabase.auth.signOut();
      setError("Akun ini tidak memiliki akses Admin CMS.");
      setBusy(false);
      return;
    }
    onLogin(data.user);
  }
  return (
    <main className="cms-login">
      <form className="cms-login-card" onSubmit={submit}>
        <div className="cms-brand-mark">
          <ShieldCheck size={25} />
        </div>
        <p className="cms-kicker">PORTAL KREASI</p>
        <h1>Masuk ke Admin</h1>
        <p>Gunakan akun operator desa yang telah didaftarkan oleh pengelola.</p>
        {!supabaseConfigured && (
          <div className="cms-notice warning">
            Konfigurasi Supabase belum tersedia. Salin <code>.env.example</code>{" "}
            ke <code>.env.local</code> dan isi URL serta publishable key proyek.
          </div>
        )}
        {error && (
          <div className="cms-alert error" role="alert">
            {error}
          </div>
        )}
        <label>
          Email
          <input
            type="email"
            autoComplete="username"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </label>
        <label>
          Kata sandi
          <input
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </label>
        <button className="cms-primary" disabled={!supabaseConfigured || busy}>
          {busy ? "Memeriksa akun…" : "Masuk"}
        </button>
        <small>
          Registrasi mandiri tidak tersedia. Minta administrator Supabase
          membuat akun operator.
        </small>
      </form>
    </main>
  );
}

const humanize = (value) =>
  String(value ?? "")
    .replaceAll("_", " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
const formatDate = (value) =>
  value
    ? new Date(value).toLocaleDateString("id-ID", { dateStyle: "medium" })
    : "—";
const blankRecord = (config) =>
  Object.fromEntries(
    config.fields.map((field) => [
      field.name,
      field.defaultValue ?? (field.name === "status" ? "draft" : ""),
    ]),
  );

function Dashboard({ user, onSignOut }) {
  const [active, setActive] = useState("overview");
  const [mobileNav, setMobileNav] = useState(false);
  const [toast, setToast] = useState(null);
  const notify = useCallback((message, type = "success") => {
    setToast({ message, type });
    window.setTimeout(() => setToast(null), 4200);
  }, []);
  return (
    <div className="cms-layout">
      <aside className={`cms-sidebar ${mobileNav ? "is-open" : ""}`}>
        <a className="cms-brand" href="#/admin">
          <span>
            <ShieldCheck size={23} />
          </span>
          <b>
            KREASI<small>ADMIN CMS</small>
          </b>
        </a>
        <button
          className={`cms-side-link ${active === "overview" ? "active" : ""}`}
          onClick={() => {
            setActive("overview");
            setMobileNav(false);
          }}
        >
          <BarChart3 size={18} />
          Ringkasan
        </button>
        <p className="cms-nav-label">KELOLA KONTEN</p>
        {resourceGroups.map((group) => (
          <section className="cms-nav-group" key={group.label}>
            <p>{group.label}</p>
            {group.items.map((key) => (
              <button
                className={`cms-side-link ${active === key ? "active" : ""}`}
                key={key}
                onClick={() => {
                  setActive(key);
                  setMobileNav(false);
                }}
              >
                {resources[key].label}
              </button>
            ))}
          </section>
        ))}
        <div className="cms-side-bottom">
          <a href={import.meta.env.BASE_URL} className="cms-side-link">
            <ArrowLeft size={17} />
            Kembali ke situs
          </a>
          <div className="cms-user">
            <span className="cms-avatar">
              {user.email?.[0]?.toUpperCase() || "A"}
            </span>
            <span>
              {user.email}
              <small>Administrator</small>
            </span>
            <button aria-label="Keluar" onClick={onSignOut}>
              <LogOut size={17} />
            </button>
          </div>
        </div>
      </aside>
      {mobileNav && (
        <button
          className="cms-scrim"
          aria-label="Tutup menu"
          onClick={() => setMobileNav(false)}
        />
      )}
      <div className="cms-main">
        <header className="cms-topbar">
          <button
            className="cms-menu-toggle"
            aria-label="Buka menu"
            onClick={() => setMobileNav(true)}
          >
            <Menu />
          </button>
          <span>Portal Informasi Desa</span>
          <span className="cms-top-user">
            <ShieldCheck size={16} />
            Admin
          </span>
        </header>
        {active === "overview" ? (
          <Overview onOpen={setActive} />
        ) : (
          <ResourceView key={active} resourceKey={active} notify={notify} />
        )}
      </div>
      {toast && (
        <div className={`cms-toast ${toast.type}`} role="status">
          {toast.type === "success" ? (
            <Check size={18} />
          ) : (
            <CircleAlert size={18} />
          )}{" "}
          {toast.message}
        </div>
      )}
    </div>
  );
}

function Overview({ onOpen }) {
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
    let live = true;
    (async () => {
      const pairs = await Promise.all(
        Object.entries(resources).map(async ([key, item]) => {
          const { count, error: e } = await supabase
            .from(item.table)
            .select("id", { count: "exact", head: true });
          return [key, { count: count || 0, error: e?.message }];
        }),
      );
      if (live) {
        setStats(Object.fromEntries(pairs));
        setError(
          pairs.some(([, v]) => v.error)
            ? "Sebagian statistik belum dapat dibaca. Periksa migration dan izin admin."
            : "",
        );
        setLoading(false);
      }
    })();
    return () => {
      live = false;
    };
  }, []);
  const total = Object.values(stats).reduce((n, v) => n + v.count, 0);
  return (
    <main className="cms-content">
      <div className="cms-page-heading">
        <div>
          <p className="cms-kicker">RINGKASAN</p>
          <h1>Dashboard</h1>
          <p>Kelola informasi desa dalam satu tempat.</p>
        </div>
      </div>
      {error && <div className="cms-alert error">{error}</div>}
      <div className="cms-stat-grid">
        <article>
          <span>Total konten</span>
          <b>{loading ? "…" : total}</b>
          <small>Seluruh modul CMS</small>
        </article>
        <article>
          <span>Jenis konten</span>
          <b>{Object.keys(resources).length}</b>
          <small>Siap dikelola</small>
        </article>
        <article>
          <span>Status</span>
          <b>
            <Activity size={22} />
          </b>
          <small>{loading ? "Memuat data" : "Terhubung ke database"}</small>
        </article>
      </div>
      <section className="cms-panel">
        <div className="cms-panel-heading">
          <div>
            <h2>Modul konten</h2>
            <p>Pilih bagian yang ingin diperbarui.</p>
          </div>
        </div>
        <div className="cms-module-grid">
          {Object.entries(resources).map(([key, item]) => (
            <button key={key} onClick={() => onOpen(key)}>
              <span>{item.label}</span>
              <b>{loading ? "…" : (stats[key]?.count ?? 0)}</b>
            </button>
          ))}
        </div>
      </section>
      <div className="cms-notice">
        <ShieldCheck size={18} /> Konten draft dan arsip hanya terlihat oleh
        admin. Hanya konten berstatus published yang tersedia untuk pengunjung.
      </div>
    </main>
  );
}

function ResourceView({ resourceKey, notify }) {
  const config = resources[resourceKey];
  const [rows, setRows] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [relatedOptions, setRelatedOptions] = useState([]);
  const pageSize = 10;
  const range = useMemo(() => pageRange(page, pageSize), [page]);
  const load = useCallback(async () => {
    setBusy(true);
    setError("");
    let request = supabase
      .from(config.table)
      .select("*", { count: "exact" })
      .order("updated_at", { ascending: false, nullsFirst: false })
      .range(range.from, range.to);
    if (statusFilter !== "all") request = request.eq("status", statusFilter);
    if (query.trim() && config.titleField)
      request = request.ilike(config.titleField, `%${query.trim()}%`);
    const { data, error: loadError, count } = await request;
    if (loadError) {
      setError(loadError.message);
      setRows([]);
      setTotal(0);
    } else {
      setRows(data || []);
      setTotal(count || 0);
    }
    setBusy(false);
  }, [config, range, statusFilter, query]);
  useEffect(() => {
    load();
  }, [load]);
  useEffect(() => {
    if (resourceKey === "products") {
      supabase
        .from("umkm")
        .select("id,name")
        .order("name")
        .then(({ data }) => setRelatedOptions(data || []));
    }
  }, [resourceKey]);
  async function beginEdit(row = null) {
    const initial = row
      ? { ...blankRecord(config), ...row }
      : blankRecord(config);
    for (const field of config.fields) {
      if (
        field.type === "textarea" &&
        initial[field.name] &&
        typeof initial[field.name] === "object"
      )
        initial[field.name] = JSON.stringify(initial[field.name], null, 2);
      if (field.type === "datetime-local" && initial[field.name]) {
        const date = new Date(initial[field.name]);
        if (!Number.isNaN(date.getTime()))
          initial[field.name] = new Date(
            date.getTime() - date.getTimezoneOffset() * 60000,
          )
            .toISOString()
            .slice(0, 16);
      }
      if (
        ["gallery", "mission", "facilities"].includes(field.name) &&
        Array.isArray(initial[field.name])
      )
        initial[field.name] = initial[field.name].join(String.fromCharCode(10));
    }
    if (resourceKey === "umkm" && row) {
      const { data: contact } = await supabase
        .from("umkm_private_contacts")
        .select("contact")
        .eq("umkm_id", row.id)
        .maybeSingle();
      initial.contact = contact?.contact || "";
    }
    setEditing({
      id: row?.id || null,
      values: initial,
      preview: Object.fromEntries(
        config.fields
          .filter((f) => f.type === "image" && initial[f.name])
          .map((f) => [f.name, initial[f.name]]),
      ),
    });
  }
  function update(name, value) {
    setEditing((current) => ({
      ...current,
      values: { ...current.values, [name]: value },
    }));
  }
  async function upload(field, file) {
    const kind = field === "file_url" ? "document" : "image";
    const problem = validateUpload(file, kind);
    if (problem) {
      notify(problem, "error");
      return;
    }
    const ext = (file.name.split(".").pop() || "bin")
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "");
    const currentUser = (await supabase.auth.getUser()).data.user;
    if (!currentUser) {
      notify("Sesi admin berakhir. Silakan masuk kembali.", "error");
      return;
    }
    const folder = `${currentUser.id}/${resourceKey}`;
    const objectName = `${folder}/${crypto.randomUUID()}.${ext}`;
    const bucket = kind === "image" ? "village-media" : "public-documents";
    const { data, error: uploadError } = await supabase.storage
      .from(bucket)
      .upload(objectName, file, { upsert: false, contentType: file.type });
    if (uploadError) {
      notify(`Unggah gagal: ${uploadError.message}`, "error");
      return;
    }
    const url =
      kind === "image"
        ? supabase.storage.from(bucket).getPublicUrl(data.path).data.publicUrl
        : data.path;
    update(field, url);
    if (kind === "image")
      setEditing((c) => ({ ...c, preview: { ...c.preview, [field]: url } }));
    notify("Berkas berhasil diunggah.");
  }
  function payload(values) {
    return buildRecordPayload({ resourceKey, config, values });
  }
  async function save(event) {
    event.preventDefault();
    setSaving(true);
    try {
      const data = payload(editing.values);
      let existingSetting = null;
      if (resourceKey === "website_settings" && !editing.id) {
        const lookup = await supabase
          .from(config.table)
          .select("id")
          .maybeSingle();
        if (lookup.error) throw lookup.error;
        existingSetting = lookup.data;
      }
      const targetId = editing.id || existingSetting?.id;
      const result = targetId
        ? await supabase
            .from(config.table)
            .update(data)
            .eq("id", targetId)
            .select()
            .single()
        : await supabase.from(config.table).insert(data).select().single();
      if (result.error) throw result.error;
      if (resourceKey === "umkm") {
        const contact = editing.values.contact?.trim() || "";
        if (contact) {
          const contactResult = await supabase
            .from("umkm_private_contacts")
            .upsert({ umkm_id: result.data.id, contact });
          if (contactResult.error) throw contactResult.error;
        } else if (editing.id) {
          const contactResult = await supabase
            .from("umkm_private_contacts")
            .delete()
            .eq("umkm_id", result.data.id);
          if (contactResult.error) throw contactResult.error;
        }
      }
      notify("Perubahan berhasil disimpan.");
      setEditing(null);
      await load();
    } catch (e) {
      notify(e.message || "Perubahan gagal disimpan.", "error");
    } finally {
      setSaving(false);
    }
  }
  async function remove(row) {
    if (
      !window.confirm(
        `Hapus “${row[config.titleField] || row.id}”? Tindakan ini tidak dapat dibatalkan.`,
      )
    )
      return;
    const { error: e } = await supabase
      .from(config.table)
      .delete()
      .eq("id", row.id);
    if (e) {
      notify(`Penghapusan gagal: ${e.message}`, "error");
      return;
    }
    notify("Konten berhasil dihapus.");
    await load();
  }
  function display(value, key) {
    if (key === "status")
      return (
        <span className={`cms-status ${value}`}>
          {value === "published"
            ? "Published"
            : value === "archived"
              ? "Archived"
              : "Draft"}
        </span>
      );
    if (key.endsWith("_at")) return formatDate(value);
    if (value == null || value === "") return "—";
    if (typeof value === "object") return JSON.stringify(value).slice(0, 68);
    return String(value).slice(0, 90);
  }
  return (
    <main className="cms-content">
      <div className="cms-page-heading">
        <div>
          <p className="cms-kicker">PENGELOLAAN KONTEN</p>
          <h1>{config.label}</h1>
          <p>Data tersimpan di database Supabase.</p>
        </div>
        <button className="cms-primary" onClick={() => beginEdit()}>
          <Plus size={18} /> Tambah
        </button>
      </div>
      <section className="cms-panel">
        <div className="cms-toolbar">
          <label className="cms-search">
            <Search size={17} />
            <input
              value={query}
              placeholder={`Cari ${config.label.toLowerCase()}…`}
              onChange={(e) => {
                setPage(1);
                setQuery(e.target.value);
              }}
            />
          </label>
          <select
            aria-label="Filter status"
            value={statusFilter}
            onChange={(e) => {
              setPage(1);
              setStatusFilter(e.target.value);
            }}
          >
            <option value="all">Semua status</option>
            <option value="draft">Draft</option>
            <option value="published">Published</option>
            <option value="archived">Archived</option>
          </select>
          <button
            className="cms-icon-button"
            aria-label="Muat ulang"
            onClick={load}
          >
            <RefreshCw size={17} />
          </button>
        </div>
        {error && (
          <div className="cms-alert error">
            <CircleAlert size={18} />
            {error}
          </div>
        )}
        {busy ? (
          <div className="cms-empty">
            <RefreshCw className="cms-spin" />
            Memuat data…
          </div>
        ) : rows.length === 0 ? (
          <div className="cms-empty">
            <FilePlus2 size={30} />
            <b>Belum ada data</b>
            <span>Tambahkan konten atau ubah filter pencarian.</span>
            <button className="cms-secondary" onClick={() => beginEdit()}>
              Tambah {config.label.toLowerCase()}
            </button>
          </div>
        ) : (
          <div className="cms-table-wrap">
            <table className="cms-table">
              <thead>
                <tr>
                  {config.columns.map((k) => (
                    <th key={k}>{humanize(k)}</th>
                  ))}
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.id}>
                    {config.columns.map((k) => (
                      <td key={k}>{display(row[k], k)}</td>
                    ))}
                    <td>
                      <div className="cms-row-actions">
                        <button
                          aria-label="Edit"
                          onClick={() => beginEdit(row)}
                        >
                          <Pencil size={16} />
                        </button>
                        <button
                          className="danger"
                          aria-label="Hapus"
                          onClick={() => remove(row)}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <div className="cms-pagination">
          <span>
            {total
              ? `${range.from + 1}–${Math.min(range.to + 1, total)} dari ${total}`
              : "0 data"}
          </span>
          <div>
            <button
              disabled={page <= 1 || busy}
              aria-label="Halaman sebelumnya"
              onClick={() => setPage((p) => p - 1)}
            >
              <ChevronLeft size={18} />
            </button>
            <span>Halaman {page}</span>
            <button
              disabled={range.to + 1 >= total || busy}
              aria-label="Halaman berikutnya"
              onClick={() => setPage((p) => p + 1)}
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      </section>
      {editing && (
        <div className="cms-modal-backdrop" role="presentation">
          <form
            className="cms-modal"
            onSubmit={save}
            role="dialog"
            aria-modal="true"
            aria-labelledby="cms-form-title"
          >
            <header>
              <div>
                <p className="cms-kicker">
                  {editing.id ? "UBAH DATA" : "KONTEN BARU"}
                </p>
                <h2 id="cms-form-title">
                  {editing.id ? "Edit" : "Tambah"} {config.label.toLowerCase()}
                </h2>
              </div>
              <button
                type="button"
                aria-label="Tutup"
                onClick={() => setEditing(null)}
              >
                <X />
              </button>
            </header>
            <div className="cms-form-grid">
              {config.fields.map((field) => (
                <label
                  className={field.type === "textarea" ? "wide" : ""}
                  key={field.name}
                >
                  {field.label}
                  {field.type === "textarea" ? (
                    <textarea
                      required={field.required}
                      rows={
                        field.name === "body" || field.name === "geojson"
                          ? 7
                          : 4
                      }
                      value={editing.values[field.name] ?? ""}
                      onChange={(e) => update(field.name, e.target.value)}
                    />
                  ) : field.type === "select" ? (
                    <select
                      required={field.required}
                      value={
                        editing.values[field.name] ??
                        (field.name === "status" ? "draft" : "")
                      }
                      onChange={(e) => update(field.name, e.target.value)}
                    >
                      {(field.choices || relatedOptions.map((o) => o.id)).map(
                        (choice, i) => (
                          <option key={choice || i} value={choice}>
                            {field.name === "umkm_id"
                              ? relatedOptions.find((o) => o.id === choice)
                                  ?.name || "Pilih UMKM"
                              : humanize(choice)}
                          </option>
                        ),
                      )}
                    </select>
                  ) : field.type === "image" || field.type === "document" ? (
                    <>
                      <input
                        type="file"
                        accept={
                          field.type === "document"
                            ? "application/pdf"
                            : "image/jpeg,image/png,image/webp,image/avif"
                        }
                        onChange={(e) =>
                          e.target.files?.[0] &&
                          upload(field.name, e.target.files[0])
                        }
                      />
                      {editing.preview[field.name] && (
                        <img
                          className="cms-image-preview"
                          src={editing.preview[field.name]}
                          alt="Pratinjau unggahan"
                        />
                      )}
                      {editing.values[field.name] && (
                        <small>Media tersimpan</small>
                      )}
                    </>
                  ) : (
                    <input
                      required={field.required}
                      type={
                        field.type === "private" ? "tel" : field.type || "text"
                      }
                      min={field.type === "number" ? "0" : undefined}
                      value={editing.values[field.name] ?? ""}
                      onChange={(e) => update(field.name, e.target.value)}
                    />
                  )}
                </label>
              ))}
            </div>
            <footer>
              <button
                type="button"
                className="cms-secondary"
                onClick={() => setEditing(null)}
              >
                Batal
              </button>
              <button className="cms-primary" disabled={saving}>
                {saving ? "Menyimpan…" : "Simpan"}
              </button>
            </footer>
          </form>
        </div>
      )}
    </main>
  );
}

export default function AdminApp() {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);
  useEffect(() => {
    if (!supabase) {
      setChecking(false);
      return;
    }
    let live = true;
    supabase.auth.getSession().then(async ({ data }) => {
      if (data.session?.user) {
        const { data: admin } = await supabase
          .from("admin_users")
          .select("user_id")
          .eq("user_id", data.session.user.id)
          .maybeSingle();
        if (admin && live) setUser(data.session.user);
        else await supabase.auth.signOut();
      }
      if (live) setChecking(false);
    });
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (!live) return;
      if (event === "SIGNED_OUT" || !session) setUser(null);
    });
    return () => {
      live = false;
      subscription.unsubscribe();
    };
  }, []);
  async function signOut() {
    await supabase.auth.signOut();
    setUser(null);
  }
  if (checking)
    return (
      <main className="cms-login">
        <p>Memeriksa sesi admin…</p>
      </main>
    );
  if (!supabaseConfigured) return <Login onLogin={setUser} />;
  return user ? (
    <Dashboard user={user} onSignOut={signOut} />
  ) : (
    <Login onLogin={setUser} />
  );
}
