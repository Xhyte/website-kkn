const definitions = {
  village_profile: [
    "Profil desa",
    "name",
    [
      "name|Nama desa|text|required",
      "tagline|Ringkasan|text",
      "history|Sejarah|textarea",
      "geography|Geografis|textarea",
      "demographics|Demografi JSON|textarea",
      "vision|Visi|textarea",
      "mission|Misi per baris|textarea",
      "general_info|Informasi umum JSON|textarea",
      "hero_image|Foto utama|image",
    ],
  ],
  village_government: [
    "Pemerintahan desa",
    "head_name",
    [
      "head_name|Nama kepala desa|text|required",
      "head_title|Jabatan|text",
      "head_photo|Foto|image",
      "welcome_message|Sambutan|textarea",
      "term_start|Awal periode|date",
      "term_end|Akhir periode|date",
      "structure|Struktur JSON|textarea",
    ],
  ],
  village_officials: [
    "Perangkat desa",
    "name",
    [
      "name|Nama|text|required",
      "position|Jabatan|text|required",
      "duties|Tugas|textarea",
      "photo_url|Foto|image",
      "sort_order|Urutan|number",
    ],
  ],
  umkm: [
    "UMKM",
    "name",
    [
      "name|Nama usaha|text|required",
      "category|Kategori|text|required",
      "description|Deskripsi|textarea",
      "address|Lokasi|text",
      "contact|Kontak pemilik (privat)|private",
      "cover_image|Foto sampul|image",
      "gallery|URL galeri per baris|textarea",
    ],
  ],
  products: [
    "Produk",
    "name",
    [
      "umkm_id|UMKM induk|select|required",
      "name|Nama produk|text|required",
      "description|Deskripsi|textarea",
      "price|Harga opsional|number",
      "currency|Mata uang|text",
      "photo_url|Foto produk|image",
    ],
  ],
  tourism: [
    "Wisata",
    "name",
    [
      "name|Nama destinasi|text|required",
      "category|Kategori|text|required",
      "description|Deskripsi|textarea",
      "location_text|Lokasi|text",
      "latitude|Latitude|number",
      "longitude|Longitude|number",
      "facilities|Fasilitas per baris|textarea",
      "opening_hours|Jam operasional|text",
      "ticket_price|Harga tiket|number",
      "access_info|Informasi akses|textarea",
      "cover_image|Foto|image",
      "gallery|Galeri URL|textarea",
    ],
  ],
  news: [
    "Berita",
    "title",
    [
      "title|Judul|text|required",
      "category|Kategori|text",
      "excerpt|Ringkasan|textarea",
      "body|Isi berita|textarea|required",
      "author|Penulis|text",
      "cover_image|Foto|image",
    ],
  ],
  announcements: [
    "Pengumuman",
    "title",
    [
      "title|Judul|text|required",
      "body|Isi|textarea|required",
      "importance|Prioritas|select",
      "starts_at|Mulai|datetime-local",
      "ends_at|Berakhir|datetime-local",
    ],
  ],
  events: [
    "Agenda",
    "title",
    [
      "title|Nama kegiatan|text|required",
      "description|Deskripsi|textarea",
      "location_text|Lokasi|text",
      "starts_at|Mulai|datetime-local",
      "ends_at|Selesai|datetime-local",
      "cover_image|Foto|image",
    ],
  ],
  village_potential: [
    "Potensi desa",
    "title",
    [
      "title|Nama potensi|text|required",
      "category|Kategori|text|required",
      "description|Deskripsi|textarea",
      "image_url|Foto|image",
    ],
  ],
  public_documents: [
    "Dokumen publik",
    "title",
    [
      "title|Nama dokumen|text|required",
      "category|Kategori|text",
      "description|Deskripsi|textarea",
      "file_url|PDF URL|document|required",
    ],
  ],
  galleries: [
    "Galeri foto",
    "title",
    [
      "title|Judul foto|text|required",
      "category|Kategori|text",
      "description|Keterangan|textarea",
      "image_url|Foto URL|text|required",
      "alt_text|Teks alternatif|text|required",
    ],
  ],
  disaster_data: [
    "Data peta",
    "title",
    [
      "title|Nama layer|text|required",
      "source_name|Sumber resmi|text|required",
      "source_url|URL sumber|text|required",
      "geojson|GeoJSON FeatureCollection|textarea|required",
      "metadata|Metadata JSON|textarea",
      "reviewed_by|Ditinjau oleh|text|required",
      "reviewed_at|Waktu tinjauan|datetime-local|required",
    ],
  ],
  website_settings: [
    "Pengaturan situs",
    "site_name",
    [
      "site_name|Nama situs|text|required",
      "tagline|Tagline|text",
      "contact_email|Email publik|text",
      "contact_phone|Telepon publik|text",
      "address|Alamat publik|textarea",
      "social_links|Tautan sosial JSON|textarea",
    ],
  ],
};
export const resources = Object.fromEntries(
  Object.entries(definitions).map(([table, [label, titleField, specs]]) => [
    table,
    {
      label,
      table,
      titleField,
      columns: [titleField, "status", "updated_at"],
      fields: [
        ...specs.map((spec) => {
          const [name, label, type = "text", required] = spec.split("|");
          const choices =
            name === "importance" ? ["low", "normal", "high"] : undefined;
          return {
            name,
            label,
            type,
            required: required === "required",
            choices,
          };
        }),
        {
          name: "status",
          label: "Status",
          type: "select",
          choices: ["draft", "published", "archived"],
        },
      ],
    },
  ]),
);
export const resourceGroups = [
  {
    label: "Konten desa",
    items: [
      "village_profile",
      "village_government",
      "village_officials",
      "village_potential",
    ],
  },
  { label: "Usaha & wisata", items: ["umkm", "products", "tourism"] },
  {
    label: "Informasi publik",
    items: ["news", "announcements", "events", "public_documents", "galleries"],
  },
  { label: "Data & pengaturan", items: ["disaster_data", "website_settings"] },
];
