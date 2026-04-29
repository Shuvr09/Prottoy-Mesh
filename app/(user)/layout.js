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
  title: "SwasthyaSeba BD — Login & Registration",
  description: "Login or register as Patient, Doctor, or Pharmacist on SwasthyaSeba BD.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={poppins.className}>
        <Header />
        {children}
      </body>
    </html>
  );
}
