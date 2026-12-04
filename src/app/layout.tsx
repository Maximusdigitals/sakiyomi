import type { Metadata, Viewport } from "next";
import "./globals.css";
import "./modern.css"; // Phase 4 modern system — AFTER globals.css (see modern.css header).

export const metadata: Metadata = {
  title: "Sakiyomi Perps — read the market, strike first",
  description:
    "Turn-based samurai prediction duel on SOL — read the market, strike first. 30-second rounds, demo points only, no real money.",
  // Relative icon path (no leading slash): under the /sakiyomi base path
  // on GitHub Pages this resolves to /sakiyomi/favicon.svg; on a server
  // deploy at / it resolves to /favicon.svg. An absolute "/favicon.svg"
  // would 404 on Pages (domain root has no such file).
  icons: { icon: "favicon.svg" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full">
        {/* Phase 6: apply the stored in-app motion choice to
            <html data-motion> BEFORE first paint, so a stored "reduced"
            never flashes full motion on reload. The motion hook in
            src/lib/motion.ts re-asserts the same value on mount and owns
            it afterwards; this script only covers the pre-hydration paint.
            Default is "fluid" — the game moves. */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              'try{document.documentElement.dataset.motion=localStorage.getItem("sakiyomi-motion")==="reduced"?"reduced":"fluid"}catch(e){document.documentElement.dataset.motion="fluid"}',
          }}
        />
        {children}
      </body>
    </html>
  );
}
