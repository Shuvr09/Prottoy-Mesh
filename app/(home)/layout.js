import { Poppins } from "next/font/google";
import "../globals.css";
import Header from "../Components/Header";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["100", "200", "300", "400", "500", "600", "700", "800", "900"],
  variable: "--font-poppins",
  display: "swap",
});

export const metadata = {
  title: "Prottoy Mesh — প্রত্যয় মেশ",
  description: "Centralized Healthcare Management System — Connecting patients, doctors, and pharmacists.",
  keywords: "Prottoy Mesh, Healthcare, Medical, QR Health Card, Doctor, Pharmacist",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={poppins.className}>
      <body className={poppins.variable}>
        <Header />
        {children}
      </body>
    </html>
  );
}