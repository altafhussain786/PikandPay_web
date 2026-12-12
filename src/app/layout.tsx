import type { Metadata } from "next";
import { JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import { AuthModal } from "@/components/auth-modal";
import { CartDrawer } from "@/components/cart-drawer";
import { Footer } from "@/components/footer";
import { BranchGate } from "@/components/branch-gate";
import { Header } from "@/components/header";
import { LocationModal } from "@/components/location-modal";
import { Providers } from "@/components/providers";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({ variable: "--font-jakarta", subsets: ["latin"], weight: ["400", "500", "600", "700", "800"] });
const jbMono = JetBrains_Mono({ variable: "--font-jb-mono", subsets: ["latin"], weight: ["500", "700"] });

export const metadata: Metadata = {
  title: "Pik&Pay SuperMarket | Groceries delivered in Dar es Salaam",
  description: "Fresh groceries and everyday essentials delivered to your door in 30–45 minutes. Pay cash when it arrives.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${jakarta.variable} ${jbMono.variable}`}>
      <head>
        {/* eslint-disable-next-line @next/next/no-page-custom-font, @next/next/google-font-display */}
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Material+Symbols+Rounded:opsz,wght,FILL,GRAD@20..48,400,0..1,0&display=block" />
      </head>
      <body>
        <Providers>
          <div className="flex min-h-screen flex-col">
            <Header />
            <main className="flex-1">{children}</main>
            <Footer />
          </div>
          <CartDrawer />
          <AuthModal />
          <LocationModal />
          <BranchGate />
        </Providers>
      </body>
    </html>
  );
}
