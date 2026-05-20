import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";

export const metadata = {
  title: "RaviTeja Foods — Admin Panel",
  description: "Admin panel to manage products for RaviTeja Foods.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body suppressHydrationWarning>
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
