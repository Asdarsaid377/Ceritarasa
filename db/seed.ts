// Data awal untuk development / instance baru. Jalankan: npm run db:seed
// 1. Akun owner dari ADMIN_EMAIL — dibuat hanya bila email itu belum ada (password tidak pernah ditimpa).
// 2. Konten contoh — dilewati jika database sudah berisi novel. Tidak pernah menimpa data.
import { randomUUID } from "node:crypto";

import { hashPassword } from "better-auth/crypto";
import { config } from "dotenv";
import { count, eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { z } from "zod";

import { appSettingsSchema, type AppSettings } from "../lib/settings";
import * as schema from "./schema";

config({ path: ".env.local" });

type SeedDb = ReturnType<typeof drizzle<typeof schema>>;

// Batas panjang sama dengan default Better Auth (8–128)
const ownerEnvSchema = z.object({
  ADMIN_EMAIL: z.email(),
  ADMIN_PASSWORD: z.string().min(8).max(128),
});

// Mengembalikan id owner. Owner = user role "admin" + akun "credential" (email/password Better Auth).
async function seedOwner(db: SeedDb): Promise<string> {
  const parsed = ownerEnvSchema.safeParse(process.env);
  if (!parsed.success) {
    throw new Error("ADMIN_EMAIL (email valid) dan ADMIN_PASSWORD (8–128 karakter) wajib diisi di .env.local");
  }
  const email = parsed.data.ADMIN_EMAIL.toLowerCase();

  const [existing] = await db
    .select({ id: schema.user.id, role: schema.user.role })
    .from(schema.user)
    .where(eq(schema.user.email, email));
  if (existing) {
    if (existing.role !== "admin") {
      throw new Error(`User ${email} sudah ada tetapi bukan admin — periksa manual, seed tidak mengubah role`);
    }
    console.log(`[seed] Owner ${email} sudah ada — dilewati.`);
    return existing.id;
  }

  const userId = randomUUID();
  const passwordHash = await hashPassword(parsed.data.ADMIN_PASSWORD);
  await db.transaction(async (tx) => {
    await tx.insert(schema.user).values({
      id: userId,
      name: "Pemilik",
      email,
      emailVerified: true,
      role: "admin",
    });
    // Format sama dengan sign-up email Better Auth: accountId = userId, providerId "credential"
    await tx.insert(schema.account).values({
      id: randomUUID(),
      accountId: userId,
      providerId: "credential",
      userId,
      password: passwordHash,
    });
  });
  console.log(`[seed] Owner ${email} dibuat.`);
  return userId;
}

type ChapterSeed = {
  no: number;
  title: string;
  price: number;
  state: "draft" | "published";
  body: string;
};

const SETTINGS: AppSettings = {
  app_name: "Kisahrasa",
  tagline: "Novel romansa dewasa, satu bab lagi sebelum tidur.",
  age_gate_enabled: true,
  age_gate_text:
    "Kisahrasa berisi cerita romansa untuk pembaca dewasa. Dengan melanjutkan, kamu menyatakan berusia 18 tahun atau lebih.",
  chapter_disclaimer:
    "Cerita ini fiksi. Seluruh tokoh berusia 18 tahun ke atas. Kemiripan dengan orang, tempat usaha, atau peristiwa nyata hanyalah kebetulan.",
  daily_bonus_coins: 10,
  bundle_discount_percent: 20,
};

const GENRES = ["Romansa Modern", "Romansa Kantor", "Misteri Romantis", "Drama Keluarga"];

// Paket usulan PRD (Koin dan harga)
const COIN_PACKAGES = [
  { coins: 100, bonus: 0, priceIdr: 15000, label: null },
  { coins: 300, bonus: 0, priceIdr: 42000, label: "Populer" },
  { coins: 700, bonus: 0, priceIdr: 89000, label: null },
  { coins: 1500, bonus: 0, priceIdr: 179000, label: "Paling hemat" },
];

const KONTRAK_CHAPTERS: ChapterSeed[] = [
  {
    no: 1,
    title: "Kafe di Ujung Losari",
    price: 0,
    state: "published",
    body: `Matahari sore jatuh miring ke Pantai Losari ketika Nadia Halim menurunkan kursi terakhir dari atas meja. Kafe Ombak baru buka pukul empat, tetapi pelanggan tetapnya selalu datang lebih awal, dan Nadia, yang di usia dua puluh tujuh lebih sering memegang penggaris arsitek daripada nampan kopi, sudah hafal pesanan mereka satu per satu.

Kafe itu peninggalan neneknya. Lantai kayunya berderit di tempat yang sama sejak Nadia kecil, dan di dinding dekat kasir masih tergantung foto hitam putih seorang perempuan muda yang tertawa di depan perahu pinisi. Setiap kali ada yang bertanya kenapa kafe sekecil ini bertahan di antara hotel dan restoran baru, Nadia hanya menjawab, "Karena Nenek bilang begitu."

Pintu berdenting. Laki-laki yang masuk tidak terlihat seperti pelanggan sore. Kemejanya terlalu rapi untuk angin laut, dan ia berdiri sebentar di ambang pintu seperti sedang mengukur ruangan. Nadia mengenalinya dari baliho di jalan Penghibur: Arga Wiranata, tiga puluh satu tahun, direktur utama Wiranata Land.

"Kami belum buka," kata Nadia.

"Saya tidak datang untuk kopi." Arga meletakkan kartu nama di meja kasir. "Saya datang untuk membicarakan lahan ini."

Nadia mendorong kartu itu kembali tanpa membacanya. "Kalau Bapak mau membeli, jawabannya sudah dikirim pengacara kami tiga kali."

"Saya tahu. Saya membaca ketiganya." Arga tidak tersinggung. Ia malah tersenyum tipis, seolah penolakan itu sudah ia perhitungkan. "Karena itu saya tidak membawa tawaran membeli."

Dari tas kulitnya ia mengeluarkan amplop cokelat tebal dan meletakkannya di samping kartu nama. Di sudut amplop tertulis dengan tinta biru: Untuk Nadia, cucu Ibu Halimah.

Nadia menatap tulisan itu lama. Hanya segelintir orang yang tahu nama lengkap neneknya.

"Baca dulu," kata Arga. "Saya kembali lusa. Kalau Mbak masih ingin saya pergi setelah itu, saya tidak akan datang lagi."

Ia pergi sebelum Nadia sempat bertanya dari mana ia mendapat nama itu.`,
  },
  {
    no: 2,
    title: "Dua Puluh Tiga Halaman",
    price: 0,
    state: "published",
    body: `Amplop itu baru dibuka setelah kafe tutup. Nadia duduk di meja dekat jendela, tempat neneknya dulu menghitung uang kas, dan menarik keluar setumpuk kertas yang dijilid rapi. Di halaman pertama tertulis: Perjanjian Kerja Sama Penataan Kawasan Ujung Losari.

Bukan perjanjian jual beli. Nadia membacanya dua kali untuk memastikan. Wiranata Land ingin membangun ruang publik di sepanjang pantai, dan mereka meminta Kafe Ombak tetap berdiri di tengahnya. Lebih aneh lagi, perjanjian itu menyebut satu nama sebagai arsitek utama: Nadia Halim.

Ia tertawa kecil sendirian. Tiga tahun lalu ia keluar dari biro arsitek di Jakarta karena desainnya selalu dikalahkan desain yang lebih murah. Sekarang perusahaan pengembang terbesar di kota ini menawarkan proyek yang selama ini hanya berani ia gambar di buku sketsa.

Halaman demi halaman ia balik. Pasal tentang anggaran, jadwal, hak cipta desain. Semuanya masuk akal, bahkan terlalu adil. Nadia mulai curiga justru karena tidak menemukan jebakan apa pun.

Lalu ia sampai di halaman dua puluh tiga.

Halaman terakhir itu tidak diketik. Kertasnya lebih tua, sedikit menguning, dan ditempel dengan hati-hati ke jilidan. Tulisannya tangan, huruf miring yang sangat Nadia kenal karena dulu ia belajar membaca dari surat-surat belanja di dapur.

Aku, Halimah, berjanji kepada keluarga Wiranata, bahwa apabila suatu hari mereka datang meminta, cucuku akan diberi kesempatan untuk memilih.

Di bawahnya ada dua tanda tangan dan tanggal sepuluh tahun lalu. Satu tanda tangan milik neneknya. Satu lagi bertuliskan Hendra Wiranata.

Nadia menyandarkan punggung ke kursi. Angin laut masuk lewat celah jendela dan membalik halaman itu sedikit, seolah ikut membaca.

Neneknya tidak pernah menyebut nama Wiranata. Tidak sekali pun, bahkan di hari-hari terakhirnya di rumah sakit, ketika ia bercerita tentang hampir semua orang yang pernah ia kenal.

Jadi apa yang sudah dijanjikan Nenek, dan kenapa harus Nadia yang memilih?`,
  },
  {
    no: 3,
    title: "Janji yang Tidak Pernah Diceritakan",
    price: 25,
    state: "published",
    body: `Kantor Wiranata Land menempati tiga lantai teratas gedung kaca di Jalan Ahmad Yani. Nadia datang tanpa janji temu, membawa jilidan kontrak yang sudah penuh coretan pensil, dan resepsionis yang melihat wajahnya memilih langsung menelepon ke atas.

Arga menemuinya di ruang rapat kecil yang menghadap laut. Ia tidak memakai jas hari ini. Lengan kemejanya digulung, dan di mejanya ada gambar kerja yang setengah jadi.

"Halaman dua puluh tiga," kata Nadia sambil meletakkan kontrak di meja. "Jelaskan."

Arga tidak berpura-pura bingung. Ia membuka laci, mengeluarkan sepucuk surat, dan menyodorkannya. "Ayah saya meninggal dua tahun lalu. Surat ini ditemukan di brankasnya, bersama perjanjian asli dengan nenekmu."

Surat itu pendek. Hendra Wiranata menulis bahwa tiga puluh tahun lalu, ketika usahanya bangkrut, seorang pemilik warung kopi di ujung Losari memberinya tempat tidur di gudang dan makan gratis selama enam bulan. Ia tidak pernah bisa membayar utang itu dengan uang, karena Ibu Halimah selalu menolak.

Jika suatu hari kami membangun di sana, tulis Hendra, jangan gusur warungnya. Tanyakan cucunya apa yang ia inginkan, lalu turuti.

Nadia membaca surat itu sampai tangannya berhenti gemetar. "Jadi kontrak ini semacam pembayaran utang."

"Bukan." Arga menggeleng. "Kalau hanya membayar utang, saya cukup membiarkan kafe itu dan membangun di sekelilingnya. Saya menaruh namamu sebagai arsitek karena saya sudah melihat portofoliomu. Desain pasar ikan yang kalah tender di Jakarta. Itu yang membuat saya datang sendiri."

Nadia tidak tahu harus marah atau tersanjung. "Kamu menyelidiki saya."

"Saya membaca karyamu," koreksi Arga. "Itu berbeda."

Untuk pertama kalinya sejak masuk ruangan, Nadia duduk. Di luar jendela, perahu-perahu kecil bergerak pelan menuju Pulau Lae-Lae.

"Saya belum bilang mau," katanya.

"Saya tahu." Arga menuangkan air ke dua gelas dan menggeser satu ke arahnya. "Pasal terakhir memberi kamu hak memilih. Saya tidak akan melanggarnya."`,
  },
  {
    no: 4,
    title: "Garis di Atas Kertas",
    price: 25,
    state: "published",
    body: `Nadia menandatangani kontrak itu seminggu kemudian, dengan tiga pasal tambahan yang ia tulis sendiri. Salah satunya berbunyi: arsitek berhak menolak setiap perubahan desain yang menghilangkan akses warga ke pantai. Arga menyetujuinya tanpa menawar.

Mereka mulai bekerja di lantai atas Kafe Ombak, karena Nadia menolak datang ke gedung kaca setiap hari. Meja makan keluarga yang lama berubah menjadi meja gambar, penuh kertas kalkir dan cangkir kopi yang sudah dingin.

Arga ternyata bukan direktur yang hanya datang untuk menandatangani. Ia membaca gambar kerja dengan teliti, bertanya tentang arah angin dan pasang surut, dan sekali waktu menghabiskan dua jam berdebat dengan Nadia soal lebar trotoar.

"Tiga meter cukup," katanya.

"Tiga meter cukup untuk orang lewat," balas Nadia. "Lima meter cukup untuk orang berhenti. Pantai ini tempat orang berhenti, Arga."

Ia mengalah dengan tawa yang membuat Nadia lupa sedang berargumen.

Suatu malam, ketika hujan pertama musim itu turun, Arga turun ke dapur dan kembali membawa dua cangkir. Kopi hitam dengan sedikit gula aren, diaduk tiga kali ke kanan.

Nadia menatap cangkirnya. "Siapa yang mengajari kamu begitu?"

"Nenekmu." Arga duduk di seberangnya. "Waktu saya kecil, Ayah sering membawa saya ke sini. Saya tidak ingat banyak, tapi saya ingat beliau mengaduk kopi seperti itu, dan selalu memarahi saya kalau saya minta susu."

Nadia tidak bisa menahan senyum. Itu memang neneknya. "Kenapa kamu tidak pernah bilang kita pernah bertemu?"

"Kamu waktu itu umur lima tahun dan sibuk menggambar perahu di dinding gudang." Arga menunjuk ke bawah. "Gambarnya masih ada, kalau belum dicat ulang."

Malam itu, setelah Arga pulang, Nadia turun ke gudang dengan senter. Di dinding paling belakang, di antara karung kopi, ada gambar perahu pinisi dari kapur yang sudah pudar. Di sebelahnya, dengan tulisan anak laki-laki yang miring, tertulis satu kata: Arga.`,
  },
  {
    no: 5,
    title: "Hujan di Anjungan",
    price: 25,
    state: "published",
    body: `Peninjauan lapangan dijadwalkan pukul enam pagi, ketika Anjungan Losari masih sepi. Tetapi langit punya rencana sendiri. Baru lima belas menit mereka mengukur, hujan turun deras, dan Nadia serta Arga berlari ke bawah atap kios yang belum buka.

Mereka berdiri berdekatan, basah sampai bahu. Gulungan gambar kerja Nadia selamat di balik jaket Arga, yang entah kapan ia lepas dan ia sampirkan padanya.

"Kamu kedinginan," kata Arga.

"Kamu yang tidak pakai jaket."

Mereka sama-sama tertawa, lalu sama-sama diam. Suara hujan memenuhi jarak di antara mereka, dan Nadia sadar ia sedang memperhatikan butir air yang menetes dari rambut Arga ke garis rahangnya.

Arga menatapnya. Lama, tetapi tidak mendesak. Ketika ia bicara, suaranya pelan.

"Nadia. Saya ingin menciummu." Ia tidak bergerak sedikit pun. "Tapi kita masih terikat kontrak, dan saya tidak mau kamu merasa tidak bisa menolak. Jadi saya hanya akan melakukannya kalau kamu yang bilang iya."

Nadia merasakan jantungnya berdetak lebih keras daripada hujan. Bagian dirinya ingin mengangguk saat itu juga. Bagian lain, yang lebih mirip neneknya, ingin memastikan dulu bahwa ia memilih dengan kepala jernih.

"Belum," katanya akhirnya. "Bukan tidak. Belum."

Arga tersenyum, dan senyum itu tidak menyimpan kecewa. "Belum itu jawaban yang bagus."

Ia mengambil satu langkah mundur, memberi ruang, lalu menyelipkan helai rambut basah dari pipi Nadia ke belakang telinganya. Hanya itu. Tangannya hangat dan cepat pergi.

Hujan reda sepuluh menit kemudian. Mereka menyelesaikan pengukuran dalam diam yang terasa nyaman, dan ketika matahari akhirnya muncul di atas laut, Nadia mendapati dirinya berharap hujan turun lagi besok pagi.`,
  },
  {
    no: 6,
    title: "Rapat Dewan",
    price: 25,
    state: "published",
    body: `Kabar itu datang lewat pesan singkat pukul sebelas malam. Rapat dewan direksi besok pagi. Satu agenda: peninjauan ulang proyek Ujung Losari.

Nadia membaca pesan itu tiga kali sebelum menelepon Arga. Suaranya terdengar lelah. "Paman saya, Rendra. Dia pemegang saham terbesar kedua. Dia ingin pasal Nenekmu dibatalkan dan kafe dibongkar. Katanya lahan itu terlalu mahal untuk sebuah warung kopi."

"Dia bisa melakukannya?"

"Kalau mayoritas dewan setuju, bisa." Ada jeda. "Kecuali saya menolak dengan suara saya sendiri. Tapi kalau saya melakukannya, Rendra akan menggugat saya sebagai direktur karena merugikan perusahaan."

Nadia memandang foto neneknya di dinding. Perempuan muda itu masih tertawa di depan perahu pinisi, seolah tidak ada yang perlu dikhawatirkan.

"Arga," katanya pelan. "Kamu tidak berutang apa-apa pada saya. Ayahmu yang berutang, dan Nenek sendiri tidak pernah menagihnya."

"Ini bukan soal utang lagi," jawab Arga. "Sudah lama bukan."

Pagi harinya Nadia datang ke gedung kaca. Ia tidak diizinkan masuk ke ruang rapat, jadi ia menunggu di lobi dengan gulungan gambar di pangkuan, menghitung menit.

Satu jam. Dua jam. Pintu lift terbuka beberapa kali, mengantar orang-orang berjas yang tidak ia kenal.

Lalu Rendra Wiranata keluar lebih dulu. Laki-laki berusia enam puluhan itu berjalan melewati Nadia, berhenti sebentar, dan menatapnya dengan pandangan yang sulit dibaca.

"Keponakan saya baru saja mempertaruhkan jabatannya untukmu," katanya. "Saya harap kafemu sepadan."

Ia pergi sebelum Nadia bisa menjawab. Di belakangnya, pintu lift terbuka sekali lagi, dan Arga keluar tanpa dasi, membawa map yang Nadia kenal betul: kontrak dua puluh tiga halaman itu.

Wajahnya tidak bisa Nadia tebak sama sekali.`,
  },
];

const KABIN_CHAPTERS: ChapterSeed[] = [
  {
    no: 1,
    title: "Penumpang yang Tidak Terdaftar",
    price: 0,
    state: "draft",
    body: `Kabin nomor tujuh seharusnya kosong sejak kapal berangkat dari Pelabuhan Soekarno-Hatta. Petugas sudah memeriksanya dua kali.

Tetapi ketika Sari, pramugari kapal berusia dua puluh enam tahun, mengetuk pintu itu pada malam kedua, seseorang menjawab dari dalam.`,
  },
];

function countWords(text: string): number {
  return text.split(/\s+/).filter(Boolean).length;
}

function publishedWordCount(chapters: ChapterSeed[]): number {
  return chapters
    .filter((chapter) => chapter.state === "published")
    .reduce((total, chapter) => total + countWords(chapter.body), 0);
}

async function main(): Promise<void> {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error("DATABASE_URL belum diisi di .env.local");
  }

  // Validasi nilai settings dengan schema yang sama dengan aplikasi
  const settingsValues = appSettingsSchema.parse(SETTINGS);

  const client = postgres(databaseUrl, { max: 1 });
  const db = drizzle({ client, schema, casing: "snake_case" });

  try {
    const ownerId = await seedOwner(db);

    const [existing] = await db.select({ total: count() }).from(schema.novels);
    if (existing && existing.total > 0) {
      console.log("[seed] Database sudah berisi novel — konten contoh dilewati, tidak ada data yang diubah.");
      return;
    }

    await db.transaction(async (tx) => {
      const genreRows = await tx
        .insert(schema.genres)
        .values(GENRES.map((name, index) => ({ name, sort: index + 1 })))
        .returning({ id: schema.genres.id, name: schema.genres.name });
      const genreId = (name: string): string | null =>
        genreRows.find((genre) => genre.name === name)?.id ?? null;

      const [kontrak, kabin] = await tx
        .insert(schema.novels)
        .values([
          {
            slug: "kontrak-di-ujung-losari",
            title: "Kontrak di Ujung Losari",
            synopsis:
              "Nadia Halim (27) hanya ingin mempertahankan kafe peninggalan neneknya di ujung Pantai Losari. Lalu Arga Wiranata (31), direktur pengembang terbesar di Makassar, datang membawa kontrak dua puluh tiga halaman. Halaman terakhirnya ditulis tangan oleh nenek Nadia sendiri, sepuluh tahun lalu.",
            genreId: genreId("Romansa Modern"),
            tags: ["kontrak", "CEO", "Makassar", "slow burn", "warisan keluarga"],
            ageRating: "adult",
            status: "ongoing",
            authorId: ownerId,
            visible: true,
            wordCount: publishedWordCount(KONTRAK_CHAPTERS),
          },
          {
            slug: "kabin-nomor-tujuh",
            title: "Kabin Nomor Tujuh",
            synopsis:
              "Kabin itu kosong sejak kapal berangkat. Setidaknya begitu menurut daftar penumpang, sampai seseorang menjawab ketukan Sari di malam kedua pelayaran.",
            genreId: genreId("Misteri Romantis"),
            tags: ["kapal", "misteri", "pelayaran"],
            ageRating: "general",
            status: "coming_soon",
            authorId: ownerId,
            visible: true,
            wordCount: publishedWordCount(KABIN_CHAPTERS),
          },
        ])
        .returning({ id: schema.novels.id });

      if (!kontrak || !kabin) {
        throw new Error("Insert novel tidak mengembalikan id");
      }

      const now = new Date();
      const toChapterRows = (novelId: string, chapters: ChapterSeed[]) =>
        chapters.map((chapter) => ({
          novelId,
          no: chapter.no,
          title: chapter.title,
          body: chapter.body,
          price: chapter.price,
          state: chapter.state,
          publishedAt: chapter.state === "published" ? now : null,
        }));

      await tx
        .insert(schema.chapters)
        .values([...toChapterRows(kontrak.id, KONTRAK_CHAPTERS), ...toChapterRows(kabin.id, KABIN_CHAPTERS)]);

      await tx.insert(schema.banners).values({
        novelId: kontrak.id,
        title: "Dua puluh tiga halaman, satu rahasia",
        ctaText: "Baca dua bab pertama gratis",
        sort: 1,
      });

      await tx.insert(schema.shelves).values([
        { title: "Mulai dari sini", novelIds: [kontrak.id], sort: 1 },
        { title: "Segera terbit", novelIds: [kabin.id], sort: 2 },
      ]);

      await tx
        .insert(schema.coinPackages)
        .values(COIN_PACKAGES.map((coinPackage, index) => ({ ...coinPackage, sort: index + 1 })));

      await tx
        .insert(schema.settings)
        .values(Object.entries(settingsValues).map(([key, value]) => ({ key, value })));
    });

    console.log("[seed] Selesai: 2 novel, 7 bab, 4 genre, 4 paket koin, 1 banner, 2 rak, settings.");
  } finally {
    await client.end();
  }
}

main().catch((error: unknown) => {
  console.error("[seed] Gagal:", error);
  process.exit(1);
});
