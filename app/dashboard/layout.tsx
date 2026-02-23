"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  const linkClass = (path: string) =>
    `block px-4 py-2 rounded-lg transition ${
      pathname === path
        ? "bg-blue-600 text-white"
        : "hover:bg-gray-100 hover:text-blue-600"
    }`;

  return (
    <div className="flex min-h-screen bg-gray-100">
      {/* Sidebar */}
      <aside className="w-64 bg-white shadow-md p-6">
        <h2 className="text-xl font-bold mb-8">Vehicles Admin</h2>

        <nav className="space-y-2">
          <Link href="/dashboard" className={linkClass("/dashboard")}>
            Overview
          </Link>

          <Link
            href="/dashboard/categories"
            className={linkClass("/dashboard/categories")}
          >
            Categories
          </Link>

          <Link
            href="/dashboard/vehicles"
            className={linkClass("/dashboard/vehicles")}
          >
            Vehicles
          </Link>
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-10">{children}</main>
    </div>
  );
}
