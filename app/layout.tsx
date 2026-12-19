import type { Metadata, Viewport } from "next";
import { Geist_Mono } from "next/font/google";
import { Providers } from "./components/Providers";
import { Shell } from "./components/Shell/Shell";
import { SmoothScroll } from "./components/SmoothScroll";
import { ToastRegion } from "./components/Toast/Toast";
import { NeurosisToast } from "./components/NeurosisToast/NeurosisToast";
import { CvToast } from "./components/CvToast/CvToast";
import { rootMetadata } from "./lib/seo";
import { themeScript } from "./lib/theme";
import { getWeather } from "./lib/weather";
import "./globals.css";

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = rootMetadata;

export const viewport: Viewport = {
  viewportFit: "cover",
};

export default async function RootLayout({
  children,
  modal,
}: Readonly<{
  children: React.ReactNode;
  modal: React.ReactNode;
}>) {
  const weather = await getWeather();

  return (
    <html lang="en" className={geistMono.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <Providers>
          <Shell weather={weather} />
          {children}
          {modal}
          <SmoothScroll />
          <ToastRegion>
            <NeurosisToast />
            <CvToast />
          </ToastRegion>
        </Providers>
      </body>
    </html>
  );
}
