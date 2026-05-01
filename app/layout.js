import "./globals.css";

export const metadata = {
  title: "QR Forge",
  description: "Generate and download high-resolution QR codes in your browser.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
