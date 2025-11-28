import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Navbar from "./components/navbar";

import "./globals.css";
import "./app.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});
const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "VueSurMer"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>

        <header className="header">
          <h1>VueSur<span>Mer</span></h1>
            <img 
              src="https://ddsirzrfvbljqxdkkkke.supabase.co/storage/v1/object/public/images-chambres/vsm.png"
              alt="Logo VueSurMer"
              className="logo"
            />
        </header>

        {/* NAVBAR client */}
        <Navbar />

        <main className="content">{children}</main>

        <footer className="footer">
          <p>© 2025 Vue Sur Mer – Tous droits réservés</p>
        </footer>

      </body>
    </html>
  );
}
