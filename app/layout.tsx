import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "RN AI Token · Internal Chat",
  description: "Chat interno estilo mensajería para conversar con el bot de RN AI Token."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
