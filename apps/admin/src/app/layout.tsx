import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "FormVanta Admin", template: "%s · FormVanta Admin" },
  description: "FormVanta Platform Administration Portal",
};

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
