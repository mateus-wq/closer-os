import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Closer.OS — o sistema operacional do closer high-ticket",
  description:
    "CRM vertical pra closer solo high-ticket. WhatsApp, pipeline, IA e comissão num lugar só — feito pra você fechar, não cadastrar.",
  metadataBase: new URL("https://closer.os"),
  openGraph: {
    title: "Closer.OS",
    description: "O SO do closer high-ticket",
    url: "https://closer.os",
    siteName: "Closer.OS",
    locale: "pt_BR",
    type: "website"
  }
};

export default function RootLayout({
  children
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR" className="dark">
      <body>{children}</body>
    </html>
  );
}
