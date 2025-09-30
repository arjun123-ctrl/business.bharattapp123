
import localFont from "next/font/local";
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import "./globals.css";
import { Providers } from "./provider";
import { UserProvider } from "@/context/UserContext";


const geistSans = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-geist-sans",
  weight: "100 900",
});
const geistMono = localFont({
  src: "./fonts/GeistMonoVF.woff",
  variable: "--font-geist-mono",
  weight: "100 900",
});

export const metadata = {
  title: "Bharattapp",
  description: "India Ka Smart Solution",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
         <UserProvider>
        <Providers>{children}</Providers>
        </UserProvider>
      </body>
    </html>
  );
}
