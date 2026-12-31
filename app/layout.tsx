import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { CornerMark } from "./_components/corner-mark";
import { SiteFooter } from "./_components/site-footer";
import { SiteHeader } from "./_components/site-header";
import { SmoothScroll } from "./_components/smooth-scroll";
import "lenis/dist/lenis.css";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Techeez | Custom AI apps that run your business process",
  description:
    "Techeez builds, hosts and monitors custom AI apps that run your business process. You set the rules and approve the risky steps.",
  // The picture for shared links is opengraph-image.png in this folder.
  openGraph: { siteName: "Techeez", type: "website" },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: "#000000",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${inter.variable} antialiased`}>
      <body className="font-sans">
        <SmoothScroll />
        <div className="flex min-h-svh flex-col overflow-x-clip">
          <SiteHeader />

          <div className="flex flex-1 flex-col px-4 sm:px-5">
            <div className="mx-auto flex w-full max-w-frame flex-1 flex-col border-x border-line">
              <main id="main" tabIndex={-1} className="flex-1 outline-none">
                {children}
              </main>

              <div className="hatch relative h-[50px] border-y border-line">
                <CornerMark className="-top-[9px] -left-[9px]" />
                <CornerMark className="-top-[9px] -right-[9px]" />
                <CornerMark className="-bottom-[9px] -left-[9px]" />
                <CornerMark className="-right-[9px] -bottom-[9px]" />
              </div>

              <SiteFooter />
            </div>
          </div>

        </div>
      </body>
    </html>
  );
}
