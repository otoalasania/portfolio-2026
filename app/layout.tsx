import type { Metadata, Viewport } from "next";
import { Geist_Mono } from "next/font/google";
import localFont from "next/font/local";
import { Providers } from "./components/Providers";
import { rootMetadata } from "./lib/seo";
import { themeScript } from "./lib/theme";
import styles from "./layout.module.css";
import "./globals.css";

const satoshi = localFont({
  variable: "--font-sans",
  src: [
    { path: "./fonts/Satoshi-Regular.woff2", weight: "400", style: "normal" },
    { path: "./fonts/Satoshi-Medium.woff2", weight: "500", style: "normal" },
    { path: "./fonts/Satoshi-Bold.woff2", weight: "700", style: "normal" },
  ],
});

const cabinet = localFont({
  variable: "--font-display",
  src: [{ path: "./fonts/CabinetGrotesk-Extrabold.woff2", weight: "800", style: "normal" }],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = rootMetadata;

export const viewport: Viewport = {
  viewportFit: "cover",
};

export default function RootLayout({
  children,
  modal,
}: Readonly<{
  children: React.ReactNode;
  modal: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${satoshi.variable} ${cabinet.variable} ${geistMono.variable} ${styles.html}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className={styles.body}>
        <Providers>
          {children}
          {modal}
        </Providers>
      </body>
    </html>
  );
}
