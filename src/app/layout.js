"use client";

import localFont from "next/font/local";
import "./globals.css";
import ClientProvider from "../../components/ClientProvider";

const poppins = localFont({
  src: [
    { path: "../../public/fonts/Poppins-Regular.ttf", weight: "400" },
    { path: "../../public/fonts/Poppins-Medium.ttf", weight: "500" },
    { path: "../../public/fonts/Poppins-SemiBold.ttf", weight: "600" },
    { path: "../../public/fonts/Poppins-Bold.ttf", weight: "700" },
  ],
  variable: "--font-poppins",
});

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning={true}>
      <head>
        <title>Tamu Kemenag</title>
      </head>
      <body className={`${poppins.variable} font-poppins`}>
        <ClientProvider>
          {children}
        </ClientProvider>
      </body>
    </html>
  );
}
