import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Toaster } from "sonner";
import { ThemeProvider } from "@/components/theme-provider";
import "./globals.css";
import { SiteAnalytics } from "@/components/site-analytics";
import { AuthHashRedirect } from "@/components/auth-hash-redirect";
import { SITE_NAME, SITE_URL } from "@/lib/site";

const geist = Geist({
  subsets: ["latin"],
  variable: "--font-geist",
  display: "swap",
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_NAME,
    template: `%s · ${SITE_NAME}`,
  },
  description: "Gestão simples para oficinas independentes.",
  applicationName: SITE_NAME,
  openGraph: {
    siteName: SITE_NAME,
    locale: "pt_PT",
    type: "website",
  },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="pt-PT"
      data-scroll-behavior="smooth"
      suppressHydrationWarning
      className={`${geist.variable} ${geistMono.variable}`}
    >
      <body
        className="min-h-screen antialiased font-sans"
        suppressHydrationWarning
      >
        <ThemeProvider>{children}</ThemeProvider>
        {/* No telemóvel os avisos ficam acima da barra de navegação da app. */}
        <Toaster richColors position="bottom-right" mobileOffset={{ bottom: "5.5rem" }} />
        <SiteAnalytics />
        <AuthHashRedirect />
      </body>
    </html>
  );
}
