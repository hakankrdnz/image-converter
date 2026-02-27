import "./globals.css";

export const metadata = {
  title: "ImageConvert — Ücretsiz Online Resim Dönüştürücü",
  description:
    "PNG, JPG, WEBP resimlerini ücretsiz ve hızlıca dönüştürün. Toplu dönüştürme desteği. Dosyalar tarayıcınızda işlenir, sunucuya gönderilmez.",
  keywords:
    "resim dönüştürücü, webp to jpg, png to jpg, jpg to webp, toplu resim dönüştürme, ücretsiz",
  openGraph: {
    title: "ImageConvert — Ücretsiz Online Resim Dönüştürücü",
    description: "PNG, JPG, WEBP resimlerini anında dönüştürün.",
    type: "website",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="tr">
      <body>{children}</body>
    </html>
  );
}
