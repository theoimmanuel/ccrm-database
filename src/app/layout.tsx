import type { Metadata } from "next";
import { JetBrains_Mono, Poppins } from "next/font/google";
import "./globals.css";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-poppins",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Pertamina Enterprise TPRM | CRBDD & ICRAM v2.0 Dashboard",
  description:
    "Sistem Manajemen Risiko Counterparty & Contractual (CRBDD & ICRAM v2.0) — PT Pertamina (Persero) & Pusat Studi Energi UGM",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={`dark ${poppins.variable} ${jetbrainsMono.variable}`}>
      <body className="min-h-screen flex flex-col selection:bg-[#006CB8] selection:text-white">
        {children}
      </body>
    </html>
  );
}
