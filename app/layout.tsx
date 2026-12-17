import type { Metadata } from "next";
import Providers from "./components/Providers";
import "./globals.css";

export const metadata: Metadata = {
  title: "লতিফ ছাত্রাবাস (পূর্ব শাখা) | Latif Hostel (East Branch)",
  description:
    "ঢাকা পলিটেকনিক শিক্ষার্থীদের জন্য নিরাপদ ও আপন আবাস — বাংলা ও ইংরেজি সাপোর্টসহ ডিজিটাল শিক্ষার্থী ও রুম ব্যবস্থাপনা।",
  icons: {
    icon: "/logo.jpeg",
    apple: "/logo.jpeg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="bn">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
