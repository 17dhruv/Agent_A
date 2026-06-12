import type { Metadata } from "next";
import { cookies } from "next/headers";
import "./globals.css";
import { AssistantWidget } from "@/components/assistant-widget";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { ScrollReveal } from "@/components/scroll-reveal";

export const metadata: Metadata = {
  title: "Luxe Studio Salon",
  description: "Premium Rewari salon website with booking, services, customer dashboard, and polished visit planning."
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const cookieStore = await cookies();
  const signedIn = Boolean(cookieStore.get("salon_customer_phone")?.value);

  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <Header />
        {children}
        <Footer />
        <AssistantWidget signedIn={signedIn} />
        <ScrollReveal />
      </body>
    </html>
  );
}
