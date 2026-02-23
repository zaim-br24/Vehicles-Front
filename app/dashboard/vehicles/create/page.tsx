"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

interface Category {
  _id: string;
  name: { en: string };
}

export default function CreateVehiclePage() {
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [specs, setSpecs] = useState({ year: "", fuel: "" });

  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategory, setSelectedCategory] = useState("");

  const [thumbnail, setThumbnail] = useState<File | null>(null);
  const [thumbnailPreview, setThumbnailPreview] = useState<string | null>(null);

  const [gallery, setGallery] = useState<File[]>([]);
  const [galleryPreview, setGalleryPreview] = useState<string[]>([]);

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchCategories = async () => {
      const res = await fetch("http://localhost:5000/api/categories");
      const data = await res.json();
      setCategories(data);
    };
    fetchCategories();
  }, []);

  const handleThumbnailChange = (file: File | null) => {
    setThumbnail(file);
    if (file) {
      setThumbnailPreview(URL.createObjectURL(file));
    }
  };

  const handleGalleryChange = (files: FileList | null) => {
    if (!files) return;
    const fileArray = Array.from(files);
    setGallery(fileArray);
    setGalleryPreview(fileArray.map((file) => URL.createObjectURL(file)));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!thumbnail || !selectedCategory) {
      return alert("All required fields must be filled");
    }

    const formData = new FormData();
    formData.append("title", JSON.stringify({ en: title }));
    formData.append("description", JSON.stringify({ en: description }));
    formData.append("specs", JSON.stringify(specs));
    formData.append("category", selectedCategory);
    formData.append("thumbnail", thumbnail);

    gallery.forEach((file) => {
      formData.append("gallery", file);
    });

    try {
      setLoading(true);

      const res = await fetch("http://localhost:5000/api/vehicles", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) throw new Error("Failed");

      alert("Vehicle created successfully");

      router.push("/dashboard/vehicles");
    } catch (err) {
      alert("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto p-6 bg-white shadow rounded-xl">
      <h1 className="text-2xl font-bold mb-6">Create Vehicle</h1>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Title */}
        <input
          type="text"
          placeholder="Title (EN)"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full border p-2 rounded"
          required
        />

        {/* Description */}
        <textarea
          placeholder="Description (EN)"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="w-full border p-2 rounded"
          required
        />

        {/* Specs */}
        <div className="grid grid-cols-2 gap-4">
          <input
            type="number"
            placeholder="Year"
            value={specs.year}
            onChange={(e) => setSpecs({ ...specs, year: e.target.value })}
            className="border p-2 rounded"
            required
          />
          <input
            type="text"
            placeholder="Fuel"
            value={specs.fuel}
            onChange={(e) => setSpecs({ ...specs, fuel: e.target.value })}
            className="border p-2 rounded"
            required
          />
        </div>

        {/* Category */}
        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="w-full border p-2 rounded"
          required
        >
          <option value="">Select Category</option>
          {categories.map((cat) => (
            <option key={cat._id} value={cat._id}>
              {cat.name.en}
            </option>
          ))}
        </select>

        {/* Thumbnail */}
        <div>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => handleThumbnailChange(e.target.files?.[0] || null)}
            required
          />

          {thumbnailPreview && (
            <img
              src={thumbnailPreview}
              alt="Preview"
              className="mt-2 h-32 rounded object-cover"
            />
          )}
        </div>

        {/* Gallery */}
        <div>
          <input
            type="file"
            multiple
            accept="image/*"
            onChange={(e) => handleGalleryChange(e.target.files)}
          />

          <div className="flex gap-2 mt-2 flex-wrap">
            {galleryPreview.map((src, index) => (
              <img
                key={index}
                src={src}
                className="h-24 rounded object-cover"
                alt="Gallery Preview"
              />
            ))}
          </div>
        </div>

        <button
          type="submit"
          className="bg-blue-600 text-white px-6 py-2 rounded"
          disabled={loading}
        >
          {loading ? "Uploading..." : "Create Vehicle"}
        </button>
      </form>
    </div>
  );
}
