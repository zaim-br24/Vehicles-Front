export default function DashboardPage() {
  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">Dashboard Overview</h1>

      <div className="grid grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-xl shadow">
          <p className="text-gray-500">Total Vehicles</p>
          <h2 className="text-2xl font-bold">--</h2>
        </div>

        <div className="bg-white p-6 rounded-xl shadow">
          <p className="text-gray-500">Total Images</p>
          <h2 className="text-2xl font-bold">--</h2>
        </div>

        <div className="bg-white p-6 rounded-xl shadow">
          <p className="text-gray-500">Recent Upload</p>
          <h2 className="text-2xl font-bold">--</h2>
        </div>
      </div>
    </div>
  );
}
