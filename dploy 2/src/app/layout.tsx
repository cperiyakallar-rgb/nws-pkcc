import type { Metadata } from "next";
import "./globals.css";
import { Toaster } from "react-hot-toast";

export const metadata: Metadata = {
  title: "BT/Periyakallar Central College – School Learning Portal",
  description: "Official learning portal of BT/Periyakallar Central College. Access study materials, exam papers, announcements, and school information.",
  keywords: "Periyakallar Central College, school portal, study materials, exam papers, Sri Lanka school",
};

import { LanguageProvider } from "@/components/LanguageContext";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <Toaster position="top-right" toastOptions={{ duration: 3000 }} />
        <LanguageProvider>
          {children}
        </LanguageProvider>
      </body>
    </html>
  );
}
