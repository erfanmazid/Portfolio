# Portfolio | پورتفولیو عرفان مزیدآبادی

پورتفولیوی شخصی فارسی و راست‌چین با Next.js App Router، React، TypeScript و Tailwind CSS. برای اجرای محلی از Node.js 22 استفاده کنید.

[نسخهٔ عمومی روی Vercel Hobby](https://portfolio-pied-nine-j82hd9p0qz.vercel.app/)

## اجرای محلی نسخهٔ فعلی

```bash
git clone https://github.com/erfanmazid/Portfolio.git
cd Portfolio
npm ci
npm run dev
```

سایت را در [localhost:3000](http://localhost:3000) باز کنید. معرفی، تماس، رزومه، وبلاگ و نمونه‌کارها به محتوای پنل متصل‌اند. پروژه‌ها و مقاله‌ها پس از انتشار در سایت نمایش داده می‌شوند.

نسخهٔ پایه برای اجرای سروری Next.js روی Vercel پیکربندی شده است. برای بررسی محلی از `npm run lint` و `npm run build` استفاده کنید. اجرای Production پس از build با `npm run start` در دسترس است. [راهنمای استقرار](docs/DEPLOYMENT.md)

## مستندات توسعه

| سند | کاربرد |
| --- | --- |
| [برنامهٔ مرحله‌به‌مرحله توسعه](docs/ROADMAP.md) | ترتیب اجرا، وابستگی‌ها، تحویل‌ها و معیار پذیرش هر مرحله |
| [طرح فنی و مدل محتوا](docs/ARCHITECTURE.md) | ساخت پنل، ذخیرهٔ محتوا و طراحی صفحهٔ جزئیات پروژه |
| [راهنمای استقرار رایگان روی Vercel](docs/DEPLOYMENT.md) | آماده‌سازی کد، اتصال GitHub، راه‌اندازی Blob و انتشار |
| [راهنمای مدیریت و معیارهای پذیرش](docs/ADMIN.md) | کار با پنل طراحی‌شده و بررسی کامل گردش انتشار |

پنل مدیریت سایت در مسیر `/admin/` در دسترس است. برای راه‌اندازی ورود با GitHub، کلیدهای `.env.example` را در `.env.local` مقداردهی کنید. انتشار اولیه روی Vercel و اتصال Blob تولید در راهنمای استقرار آمده‌اند.
