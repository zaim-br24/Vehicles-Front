"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";

interface Vehicle {
  _id: string;
  title: { en: string; de?: string };
  description?: { en: string; de?: string };
  category: string;
  specs: { year: number; fuel: string; engine?: string };
  thumbnail: { url: string; publicId: string };
  gallery: { url: string; publicId: string }[];
}

interface Category {
  _id: string;
  name: { en: string };
}

export default function EditVehiclePage() {
  const router = useRouter();
  const params = useParams();
  const vehicleId = params.id;

  const [vehicle, setVehicle] = useState<Vehicle | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [titleEn, setTitleEn] = useState("");
  const [descEn, setDescEn] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [year, setYear] = useState<number>(new Date().getFullYear());
  const [fuel, setFuel] = useState("");
  const [engine, setEngine] = useState("");
  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null);
  const [thumbnailPreview, setThumbnailPreview] = useState("");
  const [galleryFiles, setGalleryFiles] = useState<File[]>([]);
  const [galleryPreview, setGalleryPreview] = useState<string[]>([]);
  const [removeGalleryIds, setRemoveGalleryIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  const API = "http://localhost:5000/api";

  // Fetch vehicle & categories
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [vehRes, catRes] = await Promise.all([
          fetch(`${API}/vehicles/${vehicleId}`),
          fetch(`${API}/categories`),
        ]);

        const vehData = await vehRes.json();
        const catData = await catRes.json();

        setVehicle(vehData);
        setCategories(catData);

        setTitleEn(vehData.title.en);
        setDescEn(vehData.description?.en || "");
        setCategoryId(vehData.category);
        setYear(vehData.specs.year);
        setFuel(vehData.specs.fuel);
        setEngine(vehData.specs.engine || "");
        setThumbnailPreview(vehData.thumbnail.url);
        setGalleryPreview(vehData.gallery.map((g) => g.url));
      } catch (err) {
        console.error(err);
      }
    };

    fetchData();
  }, [vehicleId]);

  const handleThumbnailChange = (file: File | null) => {
    setThumbnailFile(file);
    if (file) setThumbnailPreview(URL.createObjectURL(file));
  };

  const handleGalleryChange = (files: FileList | null) => {
    if (!files) return;
    const arr = Array.from(files);
    setGalleryFiles(arr);
    setGalleryPreview((prev) =>
      prev.concat(arr.map((f) => URL.createObjectURL(f)))
    );
  };

  const toggleRemoveGallery = (publicId: string) => {
    setRemoveGalleryIds((prev) =>
      prev.includes(publicId)
        ? prev.filter((id) => id !== publicId)
        : [...prev, publicId]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!titleEn.trim() || !categoryId) return;

    const formData = new FormData();
    formData.append("title", JSON.stringify({ en: titleEn }));
    formData.append("description", JSON.stringify({ en: descEn }));
    formData.append("category", categoryId);
    formData.append("specs", JSON.stringify({ year, fuel, engine }));
    if (thumbnailFile) formData.append("thumbnail", thumbnailFile);
    galleryFiles.forEach((file) => formData.append("gallery", file));
    formData.append("removeGalleryIds", JSON.stringify(removeGalleryIds));

    try {
      setLoading(true);
      const res = await fetch(`${API}/vehicles/${vehicleId}`, {
        method: "PUT",
        body: formData,
      });
      if (!res.ok) throw new Error("Failed to update vehicle");

      router.push("/dashboard/vehicles");
    } catch (err) {
      console.error(err);
      alert("Failed to update vehicle");
    } finally {
      setLoading(false);
    }
  };

  if (!vehicle) return <p>Loading...</p>;

  return (
    <div className="p-6 bg-white shadow rounded-xl max-w-3xl">
      <h1 className="text-2xl font-bold mb-4">Edit Vehicle</h1>

      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          type="text"
          placeholder="Title (EN)"
          value={titleEn}
          onChange={(e) => setTitleEn(e.target.value)}
          className="w-full border p-2 rounded"
          required
        />

        <textarea
          placeholder="Description (EN)"
          value={descEn}
          onChange={(e) => setDescEn(e.target.value)}
          className="w-full border p-2 rounded"
        />

        <select
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
          className="border p-2 rounded"
        >
          <option value="">Select Category</option>
          {categories.map((c) => (
            <option key={c._id} value={c._id}>
              {c.name.en}
            </option>
          ))}
        </select>

        <input
          type="number"
          placeholder="Year"
          value={year}
          onChange={(e) => setYear(Number(e.target.value))}
          className="border p-2 rounded"
        />
        <input
          type="text"
          placeholder="Fuel"
          value={fuel}
          onChange={(e) => setFuel(e.target.value)}
          className="border p-2 rounded"
        />
        <input
          type="text"
          placeholder="Engine"
          value={engine}
          onChange={(e) => setEngine(e.target.value)}
          className="border p-2 rounded"
        />

        <div>
          <p className="font-semibold mb-1">Thumbnail</p>
          {thumbnailPreview && (
            <img
              src={thumbnailPreview}
              alt="Thumbnail"
              className="w-32 h-32 object-cover rounded mb-2"
            />
          )}
          <input
            type="file"
            accept="image/*"
            onChange={(e) => handleThumbnailChange(e.target.files?.[0] || null)}
          />
        </div>

        <div>
          <p className="font-semibold mb-1">Gallery</p>
          <div className="flex flex-wrap gap-2 mb-2">
            {vehicle.gallery.map((img) => (
              <div key={img.publicId} className="relative">
                <img
                  src={img.url}
                  alt=""
                  className={`w-24 h-24 object-cover rounded ${
                    removeGalleryIds.includes(img.publicId) ? "opacity-40" : ""
                  }`}
                />
                <button
                  type="button"
                  onClick={() => toggleRemoveGallery(img.publicId)}
                  className="absolute top-0 right-0 bg-red-600 text-white rounded-full w-6 h-6 flex items-center justify-center"
                >
                  x
                </button>
              </div>
            ))}
          </div>
          <input
            type="file"
            accept="image/*"
            multiple
            onChange={(e) => handleGalleryChange(e.target.files)}
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="bg-blue-600 text-white px-4 py-2 rounded"
        >
          {loading ? "Updating..." : "Update Vehicle"}
        </button>
      </form>
    </div>
  );
}
