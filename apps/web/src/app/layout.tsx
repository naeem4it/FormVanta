import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "FormVanta — Online Form Builder", template: "%s · FormVanta" },
  description: "Build powerful online forms, collect data, accept payments and automate workflows — no code required.",
  applicationName: "FormVanta",
};

export const viewport: Viewport = { themeColor: "#5B3DF5" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
