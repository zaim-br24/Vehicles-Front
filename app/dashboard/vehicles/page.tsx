"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface Vehicle {
  _id: string;
  title: { en: string };
  specs: { year: string; fuel: string };
}

export default function VehiclesPage() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);

  const fetchVehicles = async () => {
    const res = await fetch("http://localhost:5000/api/vehicles");
    const data = await res.json();
    setVehicles(data);
  };

  useEffect(() => {
    fetchVehicles();
  }, []);

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure?")) return;

    await fetch(`http://localhost:5000/api/vehicles/${id}`, {
      method: "DELETE",
    });

    fetchVehicles();
  };

  return (
    <div className="p-6 bg-white shadow rounded-xl">
      <div className="flex justify-between mb-4">
        <h1 className="text-xl font-bold">Vehicles</h1>
        <Link
          href="/dashboard/vehicles/create"
          className="bg-blue-600 text-white px-4 py-2 rounded"
        >
          + Add Vehicle
        </Link>
      </div>

      <table className="w-full border">
        <thead className="bg-gray-100">
          <tr>
            <th className="p-2 text-left">Title</th>
            <th className="p-2 text-left">Year</th>
            <th className="p-2 text-left">Fuel</th>
            <th className="p-2 text-left">Actions</th>
          </tr>
        </thead>
        <tbody>
          {vehicles.map((vehicle) => (
            <tr key={vehicle._id} className="border-t">
              <td className="p-2">{vehicle.title.en}</td>
              <td className="p-2">{vehicle.specs.year}</td>
              <td className="p-2">{vehicle.specs.fuel}</td>
              <td className="p-2 flex gap-2">
                <Link
                  href={`/dashboard/vehicles/edit/${vehicle._id}`}
                  className="text-blue-600"
                >
                  Edit
                </Link>
                <button
                  onClick={() => handleDelete(vehicle._id)}
                  className="text-red-600"
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
