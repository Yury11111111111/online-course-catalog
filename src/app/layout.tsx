import type { Metadata } from "next";
import { Header } from "@/components/header";
import "./globals.css";

export const metadata: Metadata = {
  title: "Каталог курсов",
  description:
    "Находите онлайн-курсы с помощью обычного и семантического поиска.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ru">
      <body>
        <Header />
        <main>{children}</main>
        <footer className="site-footer">
          <div className="container footer-inner">
            <span className="brand">Каталог курсов</span>
            <span>Онлайн-курсы для самостоятельного обучения</span>
          </div>
        </footer>
      </body>
    </html>
  );
}
