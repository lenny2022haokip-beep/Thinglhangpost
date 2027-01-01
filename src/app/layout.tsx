import type { Metadata, Viewport } from "next";
import "./globals.css";
import { NewsPreferencesProvider } from "@/context/NewsPreferencesContext";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#21150b",
};

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title: {
    default: "Thinglhang Post — From the Hills, For the Hills",
    template: "%s | Thinglhang Post",
  },
  description:
    "Dignified, accurate coverage of regional news, local opportunities, government schemes, sports, weather, and Sahei Local Magazine for the Kuki-Zo community.",
  openGraph: {
    title: "Thinglhang Post — From the Hills, For the Hills",
    description:
      "Independent bilingual (English & Thadou-Kuki) regional journalism and Sahei Local Magazine.",
    type: "website",
    images: ["/images/hills-lead.jpg"],
  },
  twitter: {
    card: "summary_large_image",
    title: "Thinglhang Post — From the Hills, For the Hills",
    description:
      "Independent regional journalism and Sahei Local Magazine across the hill districts.",
    images: ["/images/hills-lead.jpg"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,500;0,700;0,900;1,400;1,700&family=Source+Serif+4:ital,opsz,wght@0,8..60,400;0,8..60,600;0,8..60,700;1,8..60,400&family=DM+Sans:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen antialiased pb-20 md:pb-0">
        <a
          href="#main-content"
          className="font-sans-ui sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[100] focus:border-2 focus:px-4 focus:py-2 focus:text-xs focus:font-bold focus:uppercase focus:shadow-lg"
          style={{
            backgroundColor: "var(--nav-bg)",
            borderColor: "var(--gold-bright)",
            color: "var(--cream)",
          }}
        >
          Skip to main content
        </a>
        <NewsPreferencesProvider>{children}</NewsPreferencesProvider>
      </body>
    </html>
  );
}
