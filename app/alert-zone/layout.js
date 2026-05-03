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
  title: "Alert Zone — Disease Outbreak Monitor | Prottoy Mesh",
  description:
    "Real-time disease outbreak monitoring across Bangladesh. View district-level health alerts, disease trends, and outbreak predictions.",
  keywords:
    "Alert Zone, Disease Outbreak, Bangladesh Health, Prottoy Mesh, Epidemic Monitor",
};

export default function AlertZoneLayout({ children }) {
  return (
    <html lang="en" className={poppins.className}>
      <body className={poppins.variable}>
        <Header />
        {children}
      </body>
    </html>
  );
}
