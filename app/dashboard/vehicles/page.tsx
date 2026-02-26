"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface Vehicle {
  _id: string;
  title: { en: string };
  category: { _id: string; name: { en: string } };
  specs: { year: string };
  thumbnail: { url: string };
}

export default function VehiclesPage() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);

  const fetchVehicles = async () => {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/vehicles/all`);

    const data = await res.json();
    console.log(data);  
    setVehicles(data);
  };

  useEffect(() => {
    fetchVehicles();
  }, []);

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure?")) return;

    await fetch(`${process.env.NEXT_PUBLIC_API_URL}/vehicles/${id}`, {
      method: "DELETE",
    });

    fetchVehicles();
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Vehicles</h1>
        <Link
          href="/dashboard/vehicles/create"
          className="bg-blue-600 text-white px-4 py-2 rounded-xl hover:bg-blue-700 transition"
        >
          + Add Vehicle
        </Link>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full border-separate border-spacing-0 rounded-xl overflow-hidden shadow-lg">
          <thead className="bg-gray-100">
            <tr>
              <th className="p-3 text-left">Thumbnail</th>
              <th className="p-3 text-left">Title</th>
              <th className="p-3 text-left">Year</th>
              <th className="p-3 text-left">Category</th>
              <th className="p-3 text-left">Actions</th>
            </tr>
          </thead>
          <tbody>
            {vehicles.map((vehicle, index) => (
              <tr
                key={vehicle._id}
                className={`border-t ${
                  index % 2 === 0 ? "bg-gray-100" : "bg-white"
                } hover:bg-blue-50 transition`}
              >
                <td className="p-3">
                  <img
                    src={vehicle.thumbnail.url}
                    alt={vehicle.title.en}
                    className="w-20 h-20 object-cover rounded-xl"
                  />
                </td>
                <td className="p-3">{vehicle.title.en}</td>
                <td className="p-3">{vehicle.specs.year}</td>
                <td className="p-3">{vehicle.category?.name.en}</td>
                <td className="p-3">
                  <div className="flex gap-2">
                    <Link
                      href={`/dashboard/vehicles/edit/${vehicle._id}`}
                      className="flex-1 text-center text-blue-600 p-2 rounded-xl bg-blue-100 hover:bg-blue-300 transition"
                    >
                      Edit
                    </Link>
                    <button
                      onClick={() => handleDelete(vehicle._id)}
                      className="flex-1 text-center text-red-600 p-2 rounded-xl bg-red-100 hover:bg-red-300 transition"
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {vehicles.length === 0 && (
              <tr>
                <td colSpan={5} className="p-4 text-center text-gray-500">
                  No vehicles found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
