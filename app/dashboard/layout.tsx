export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen bg-gray-100">
      {/* Sidebar */}
      <aside className="w-64 bg-white shadow-md p-6">
        <h2 className="text-xl font-bold mb-8">Vehicles Admin</h2>
        <nav className="space-y-4">
          <a href="/dashboard" className="block hover:text-blue-600">
            Overview
          </a>
          <a href="/dashboard/categories" className="block hover:text-blue-600">
            Categories
          </a>
          <a href="/dashboard/vehicles" className="block hover:text-blue-600">
            Vehicles
          </a>
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-10">{children}</main>
    </div>
  );
}
