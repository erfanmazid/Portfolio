import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { Toaster } from "react-hot-toast";

const iranSans = localFont({
  src: "./fonts/IRANSans.woff2",
  variable: "--font-iran-sans",
  weight: "100 900",
  display: "swap",
});

export const metadata: Metadata = {
  title: "عرفان مزیدآبادی | Portfolio",
  description: "پورتفولیوی عرفان مزیدآبادی، توسعه‌دهندهٔ فرانت‌اند، شامل نمونه‌کارها و رزومه.",
  icons: {
    icon: "/profile.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fa" dir="rtl">
      <body
        className={`font-iranSans ${iranSans.variable} h-screen antialiased bg-smoky-black p-5 `}
      >
        <Toaster position="top-center" />
        {children}
      </body>
    </html>
  );
}
