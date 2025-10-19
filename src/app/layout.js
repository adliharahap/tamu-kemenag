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

// Anda bisa mendefinisikan metadata di sini
// Ini akan secara otomatis menambahkan tag <title> dan <link rel="icon">
export const metadata = {
  title: 'Tamu Kemenag',
  description: 'Aplikasi pencatat tamu Kemenag',
  icons: {
    icon: '/logo3.png',
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning={true}>
      <body className={`${poppins.variable} font-poppins`}>
        <ClientProvider>
          {children}
        </ClientProvider>
      </body>
    </html>
  );
}
