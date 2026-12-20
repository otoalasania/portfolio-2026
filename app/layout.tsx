import type { Metadata, Viewport } from "next";
import { Fragment_Mono } from "next/font/google";
import { Providers } from "./components/Providers";
import { Shell } from "./components/Shell/Shell";
import { SmoothScroll } from "./components/SmoothScroll";
import { ToastRegion } from "./components/Toast/Toast";
import { CvToast } from "./components/CvToast/CvToast";
import { rootMetadata } from "./lib/seo";
import { themeScript } from "./lib/theme";
import { getWeather } from "./lib/weather";
import "./globals.css";

const fragmentMono = Fragment_Mono({
  variable: "--font-mono",
  weight: "400",
  subsets: ["latin"],
});

export const metadata: Metadata = rootMetadata;

export const viewport: Viewport = {
  viewportFit: "cover",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const weather = await getWeather();

  return (
    <html lang="en" className={fragmentMono.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <Providers>
          <Shell weather={weather} />
          {children}
          <SmoothScroll />
          <ToastRegion>
            <CvToast />
          </ToastRegion>
        </Providers>
      </body>
    </html>
  );
}
