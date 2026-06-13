# Turborepo Starter

Proyek monorepo menggunakan Turborepo untuk mengelola aplikasi API dan frontend secara efisien.

## Arsitektur Sistem

| Layer | Teknologi |
|-------|-----------|
| Monorepo | Turborepo |
| API | Hono · Prisma ORM · PostgreSQL |
| Frontend | Next.js |
| Database | PostgreSQL |

### Struktur Aplikasi

- **API**: Backend API menggunakan Hono framework dengan Prisma sebagai ORM untuk berkomunikasi dengan PostgreSQL
- **Frontend**: Aplikasi web menggunakan Next.js untuk server-side rendering dan routing
- **Database**: PostgreSQL sebagai database relational utama

## Panduan Instalasi

### Prasyarat

Pastikan sistem Anda telah menginstal:

- Node.js (versi 18.x atau lebih tinggi)
- npm, pnpm, atau yarn sebagai package manager
- Git
- PostgreSQL (versi 14 atau lebih tinggi)

### Clone Repository

Clone repository ke mesin lokal Anda:

```sh
git clone https://github.com/Isann22/EAS-KEMJAR.git
cd EAS-KEMJAR
```



### Install Dependencies

Install semua dependencies untuk monorepo:

```sh
npm install
```

Atau jika menggunakan pnpm:

```sh
pnpm install
```

Atau jika menggunakan yarn:

```sh
yarn install
```

### Setup Environment Variables

Konfigurasi environment variables untuk setiap aplikasi:

1. Buat file `.env` di direktori API:

```sh
cp apps/api/.env.example apps/api/.env
```

2. Buat file `.env` di direktori web:

```sh
cp apps/web/.env.example apps/web/.env
```

3. Isi konfigurasi database di `apps/api/.env`:

```env
DATABASE_URL="postgresql://user:password@localhost:5432/dbname"
```

4. Sesuaikan konfigurasi lainnya sesuai kebutuhan di masing-masing file `.env`

### Setup Database dengan Prisma

Setelah konfigurasi database selesai, jalankan perintah berikut untuk setup database:

1. Generate Prisma Client:

```sh
cd apps/api
npx prisma generate
```

2. Jalankan migrasi database:

```sh
npx prisma migrate dev
```

Perintah ini akan:
- Membuat database jika belum ada
- Menjalankan semua migrasi yang belum dijalankan
- Generate Prisma Client terbaru



3. (Opsional) Buka Prisma Studio untuk mengelola data:

```sh
npx prisma studio
```

### Menjalankan Aplikasi

Jalankan development server untuk semua aplikasi:

```sh
npm run dev
```

Atau menggunakan turbo langsung:

```sh
npx turbo dev
```

Aplikasi akan tersedia di:
- API: http://localhost:3000
- Frontend: http://localhost:3001

### Build Production

Build semua aplikasi untuk production:

```sh
npm run build
```

Atau menggunakan turbo langsung:

```sh
npx turbo build
```

## Apa Saja yang Ada di Dalam?

Monorepo ini mencakup aplikasi dan package berikut:

### Aplikasi dan Package

- `api`: Backend API menggunakan [Hono](https://hono.dev/) dengan Prisma ORM dan PostgreSQL
- `web`: Frontend aplikasi menggunakan [Next.js](https://nextjs.org/)
- `@repo/ui`: Komponen UI yang dibagikan antar aplikasi
- `@repo/eslint-config`: Konfigurasi `eslint` (termasuk `eslint-config-next` dan `eslint-config-prettier`)
- `@repo/typescript-config`: File `tsconfig.json` yang digunakan di seluruh monorepo


## Perintah Lanjutan

### Build Spesifik Aplikasi

Anda dapat build aplikasi tertentu menggunakan [filter](https://turborepo.dev/docs/crafting-your-repository/running-tasks#using-filters):

Build hanya aplikasi API:

```sh
npx turbo build --filter=api
```

Build hanya aplikasi web:

```sh
npx turbo build --filter=web
```

### Development Mode untuk Aplikasi Tertentu

Jalankan development mode untuk aplikasi tertentu:

Development hanya untuk API:

```sh
npx turbo dev --filter=api
```

Development hanya untuk web:

```sh
npx turbo dev --filter=web
```

### Perintah Prisma Tambahan

Reset database (hapus semua data dan jalankan ulang migrasi):

```sh
cd apps/api
npx prisma migrate reset
```

Membuat migrasi baru setelah mengubah schema:

```sh
cd apps/api
npx prisma migrate dev --name nama_migrasi
```

Deploy migrasi ke production:

```sh
cd apps/api
npx prisma migrate deploy
```

Melihat status migrasi:

```sh
cd apps/api
npx prisma migrate status
```



## Referensi dan Dokumentasi



### Turborepo
- [Tasks](https://turborepo.dev/docs/crafting-your-repository/running-tasks)
- [Caching](https://turborepo.dev/docs/crafting-your-repository/caching)
- [Filtering](https://turborepo.dev/docs/crafting-your-repository/running-tasks#using-filters)
- [Configuration Options](https://turborepo.dev/docs/reference/configuration)

### Backend (API)
- [Hono Documentation](https://hono.dev/)
- [Prisma Documentation](https://www.prisma.io/docs)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)

### Frontend
- [Next.js Documentation](https://nextjs.org/docs)
- [React Documentation](https://react.dev/)

## Troubleshooting

### Database Connection Error

Jika mengalami error koneksi database, pastikan:
1. PostgreSQL service sudah berjalan
2. Konfigurasi `DATABASE_URL` di `.env` sudah benar
3. Database sudah dibuat sesuai dengan nama di connection string

### Prisma Client Error

Jika Prisma Client belum ter-generate, jalankan:

```sh
cd apps/api
npx prisma generate
```

### Port Already in Use

Jika port sudah digunakan, Anda dapat mengubah port di konfigurasi masing-masing aplikasi atau stop proses yang menggunakan port tersebut.
