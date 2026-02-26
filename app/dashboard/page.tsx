"use client";

import { useEffect, useState } from "react";

interface Vehicle {
  _id: string;
  title: { en: string };
  thumbnail: { url: string };
  createdAt: string;
}

interface Category {
  _id: string;
  name: { en: string };
}

export default function DashboardPage() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [recentUpload, setRecentUpload] = useState<Vehicle | null>(null);

  const API = `${process.env.NEXT_PUBLIC_API_URL}`;

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [vehRes, catRes] = await Promise.all([
          fetch(`${API}/vehicles/all`),
          fetch(`${API}/categories`),
        ]);

        const vehData: Vehicle[] = await vehRes.json();
        const catData: Category[] = await catRes.json();

        setVehicles(vehData);
        setCategories(catData);

        if (vehData.length > 0) {
          const sorted = [...vehData].sort(
            (a, b) =>
              new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          );
          setRecentUpload(sorted[0]);
        }
      } catch (err) {
        console.error(err);
      }
    };

    fetchData();
  }, []);

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString("de-DE", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold mb-8">Dashboard Overview</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Vehicles */}
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 text-white p-6 rounded-2xl shadow-lg hover:scale-[1.02] transition duration-300">
          <p className="opacity-80">Total Vehicles</p>
          <h2 className="text-3xl font-bold mt-2">{vehicles.length}</h2>
        </div>

        {/* Categories */}
        <div className="bg-gradient-to-br from-purple-500 to-purple-600 text-white p-6 rounded-2xl shadow-lg hover:scale-[1.02] transition duration-300">
          <p className="opacity-80">Total Categories</p>
          <h2 className="text-3xl font-bold mt-2">{categories.length}</h2>
        </div>

        {/* Recent Upload */}
        <div className="bg-white p-6 rounded-2xl shadow-lg hover:scale-[1.02] transition duration-300 flex flex-col justify-between">
          <p className="text-gray-500 mb-4">Recent Upload</p>

          {recentUpload ? (
            <div className="flex items-center gap-4">
              <img
                src={recentUpload.thumbnail.url}
                alt={recentUpload.title.en}
                className="w-16 h-16 rounded-xl object-cover shadow"
              />

              <div>
                <h3 className="font-semibold">{recentUpload.title.en}</h3>
                <p className="text-sm text-gray-500">
                  {formatDate(recentUpload.createdAt)}
                </p>
              </div>
            </div>
          ) : (
            <h2 className="text-xl font-bold">--</h2>
          )}
        </div>
      </div>
    </div>
  );
}
