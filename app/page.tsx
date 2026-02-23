import Link from "next/link";

export default function HomePage() {
  return (
    <main className="flex flex-col items-center justify-center min-h-screen bg-gray-100 p-10">
      <h1 className="text-5xl font-bold mb-8 text-center">
        Welcome to Vehicles Admin
      </h1>

      <p className="text-gray-600 mb-10 text-center max-w-xl">
        This dashboard allows you to manage vehicles, upload images, and
        organize your fleet efficiently. Navigate below to get started.
      </p>

      <div className="flex gap-6">
        <Link
          href="/dashboard"
          className="bg-blue-600 text-white px-6 py-3 rounded-xl shadow hover:bg-blue-700 transition"
        >
          Go to Dashboard
        </Link>

        <Link
          href="/dashboard/vehicles"
          className="bg-gray-200 text-gray-800 px-6 py-3 rounded-xl shadow hover:bg-gray-300 transition"
        >
          Manage Vehicles
        </Link>
      </div>
    </main>
  );
}
