import type { Metadata, Viewport } from "next";

export const viewport: Viewport = {
  themeColor: "#CE1126",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  viewportFit: "cover",
};

export const metadata: Metadata = {
  title: "Colombia Responde - Plataforma de Emergencia",
  description: "Plataforma unificada de respuesta al terremoto M7.4. Emergencias, albergues, centros de acopio, búsqueda de desaparecidos. Funciona SIN internet. Gratis.",
  manifest: "/manifest.json",
  icons: { icon: "/favicon.svg", apple: "/icons/icon-192.png" },
  openGraph: {
    title: "Colombia Responde - Ayuda Tras el Terremoto",
    description: "Reporta emergencias, encuentra albergues, busca desaparecidos. Funciona sin internet.",
    url: "https://helpcolombia.site",
    siteName: "Colombia Responde",
    locale: "es_CO",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Colombia Responde - Ayuda Tras el Terremoto",
    description: "Reporta emergencias, encuentra albergues, busca desaparecidos. Funciona sin internet.",
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Colombia Responde",
  },
};

import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import EmergencyBar from "@/components/EmergencyBar";
import InstallBanner from "@/components/InstallBanner";
import OfflineIndicator from "@/components/OfflineIndicator";
import SWRegister from "@/components/SWRegister";
import ChatBot from "@/components/ChatBot";
import QuickSOS from "@/components/QuickSOS";
import QuickAdd from "@/components/QuickAdd";
import PushNotifications from "@/components/PushNotifications";
import LiveAlerts from "@/components/LiveAlerts";
import "./globals.css";

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-[#f5f5f7] text-gray-900">
        <InstallBanner />
        <EmergencyBar />
        <OfflineIndicator />
        <Navbar />
        <main className="flex-1 max-w-5xl mx-auto w-full px-3 sm:px-4 py-3 sm:py-5">
          {children}
        </main>
        <Footer />
        <SWRegister />
        <PushNotifications />
        <LiveAlerts />
        <ChatBot />
        <QuickAdd />
        <QuickSOS />
      </body>
    </html>
  );
}
