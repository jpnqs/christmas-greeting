import type { Metadata } from "next";
import { Fredoka, Mountains_of_Christmas } from "next/font/google";
import "./globals.css";

const fredoka = Fredoka({ subsets: ["latin"], variable: "--font-body" });
const xmas = Mountains_of_Christmas({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-xmas",
});

export const metadata: Metadata = {
  title: "Fromme Weihnacht, Lorenz! 🎄",
  description: "Ein glitzernder, leicht alberner Weihnachtsgruß für Lorenz Kunkel.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="de">
      <body className={`${fredoka.variable} ${xmas.variable}`}>{children}</body>
    </html>
  );
}
