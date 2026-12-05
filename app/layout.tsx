import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Link from "next/link";
import LogoutButton from "./LogoutButton";
import Chatbot from "./chatbot";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Boutique Management",
  description: "Manage your boutique easily",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${inter.className} flex h-screen bg-gray-50`}>
        
        {/* SIDEBAR NAVIGATION */}
        <aside className="w-64 bg-pink-900 text-white flex flex-col shadow-lg">
          <div className="p-6 text-2xl font-bold border-b border-pink-800">
            🌸 Boutique
          </div>
          <nav className="flex-1 overflow-y-auto p-4 space-y-1">
            <Link href="/dashboard" className="block p-3 rounded hover:bg-pink-800 transition">
               Dashboard
            </Link>
            <Link href="/customers" className="block p-3 rounded hover:bg-pink-800 transition">
               Customers
            </Link>
            <Link href="/orders" className="block p-3 rounded hover:bg-pink-800 transition">
               Orders
            </Link>
            <Link href="/tailoring" className="block p-3 rounded hover:bg-pink-800 transition">
               Tailoring
            </Link>
            <Link href="/products" className="block p-3 rounded hover:bg-pink-800 transition">
               Products
            </Link>
            <Link href="/history" className="block p-3 rounded hover:bg-pink-800 transition">
               History (Audit)
            </Link>
            <Link href="/assets" className="block p-3 rounded hover:bg-pink-800 transition">
               Assets
            </Link>
            <Link href="/expenses" className="block p-3 rounded hover:bg-pink-800 transition">
               Expenses
            </Link>
            <Link href="/employees" className="block p-3 rounded hover:bg-pink-800 transition">
               Employees
            </Link>
            <Link href="/suppliers" className="block p-3 rounded hover:bg-pink-800 transition">
               Suppliers
            </Link>
            <Link href="/settings" className="block p-3 rounded hover:bg-pink-800 transition">
               Settings
            </Link>

            <LogoutButton />
          </nav>
        </aside>

        {/* MAIN CONTENT AREA */}
        <main className="flex-1 overflow-y-auto">
          {children}
        </main>
        <Chatbot />

      </body>
    </html>
  );
}