import type { Metadata, Viewport } from "next";
import { Barlow_Condensed, IBM_Plex_Mono, Inter } from "next/font/google";
import AppShell from "@/components/layout/AppShell";
import { AuthProvider } from "@/components/providers/AuthProvider";
import { SampleDataProvider } from "@/components/providers/SampleDataProvider";
import "./globals.css";

const barlowCondensed = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-sign",
  display: "swap",
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-mono",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-body",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#04121c",
  colorScheme: "dark",
};

export const metadata: Metadata = {
  title: {
    default: "ARC Lead Desk | ARC Innovation",
    template: "%s | ARC Lead Desk",
  },
  description:
    "Website-development lead discovery, technical website auditing, and human-approved outreach workspace for ARC Innovation across Malappuram and Kerala.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${barlowCondensed.variable} ${ibmPlexMono.variable} ${inter.variable}`}
    >
      <body className="antialiased">
        <AuthProvider>
          <SampleDataProvider>
            <AppShell>{children}</AppShell>
          </SampleDataProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
