import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { NotOpenNote } from "./_components/action-link";
import { CornerMark } from "./_components/corner-mark";
import { SiteHeader } from "./_components/site-header";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Techeez | Custom AI apps that run your business process",
  description:
    "Techeez builds, hosts and monitors custom AI apps that run your business process. You set the rules and approve the risky steps.",
};

export const viewport: Viewport = {
  themeColor: "#000000",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${inter.variable} antialiased`}>
      <body className="font-sans">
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

              <footer className="flex h-[72px] items-center justify-center text-sm font-medium tracking-[-0.03em] text-muted">
                © Techeez
              </footer>
            </div>
          </div>

          {/* Kept outside the pages: Next.js leaves visited pages in the document, and ids must stay unique. */}
          <NotOpenNote />
        </div>
      </body>
    </html>
  );
}
