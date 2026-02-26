"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import imageCompression from "browser-image-compression";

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
  const [uploadProgress, setUploadProgress] = useState(0);

  const API = `${process.env.NEXT_PUBLIC_API_URL}`;

  // Fetch vehicle & categories
  useEffect(() => {
    const fetchData = async () => {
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
    };

    fetchData();
  }, [vehicleId]);

  // Handle thumbnail with compression
  const handleThumbnailChange = async (file: File | null) => {
    if (!file) {
      setThumbnailFile(null);
      setThumbnailPreview("");
      return;
    }
    const compressed = await imageCompression(file, {
      maxSizeMB: 1,
      maxWidthOrHeight: 1024,
    });
    setThumbnailFile(compressed);
    setThumbnailPreview(URL.createObjectURL(compressed));
  };

  // Handle gallery with compression
  const handleGalleryChange = async (files: FileList | null) => {
    if (!files) return;
    const arr = Array.from(files);

    const compressedArr = await Promise.all(
      arr.map((f) =>
        imageCompression(f, { maxSizeMB: 1, maxWidthOrHeight: 1024 }),
      ),
    );

    setGalleryFiles((prev) => [...prev, ...compressedArr]);
    setGalleryPreview((prev) => [
      ...prev,
      ...compressedArr.map((f) => URL.createObjectURL(f)),
    ]);
  };

  // Toggle remove for existing images
  const toggleRemoveGallery = (publicId: string) => {
    setRemoveGalleryIds((prev) =>
      prev.includes(publicId)
        ? prev.filter((id) => id !== publicId)
        : [...prev, publicId],
    );
  };

  // Drag & drop handler
  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (e.dataTransfer.files) handleGalleryChange(e.dataTransfer.files);
  };
  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) =>
    e.preventDefault();

  // Submit handler
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setUploadProgress(0);

    try {
      const formData = new FormData();
      formData.append("title", JSON.stringify({ en: titleEn }));
      formData.append("description", JSON.stringify({ en: descEn }));
      formData.append("category", categoryId);
      formData.append("specs", JSON.stringify({ year, fuel, engine }));

      if (thumbnailFile) formData.append("thumbnail", thumbnailFile);

      galleryFiles.forEach((file) => formData.append("gallery", file));
      formData.append("removeGalleryIds", JSON.stringify(removeGalleryIds));

      const xhr = new XMLHttpRequest();
      xhr.open("PUT", `${API}/vehicles/${vehicleId}`);

      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable) {
          setUploadProgress(Math.round((event.loaded / event.total) * 100));
        }
      };

      xhr.onload = () => {
        setLoading(false);
        if (xhr.status >= 200 && xhr.status < 300) {
          router.push("/dashboard/vehicles");
        } else {
          alert("Update failed");
        }
      };

      xhr.onerror = () => {
        setLoading(false);
        alert("Update failed");
      };

      xhr.send(formData);
    } catch (err) {
      setLoading(false);
      alert("Update failed");
    }
  };

  if (!vehicle)
    return (
      <div className="p-6">
        <div className="animate-pulse h-6 bg-gray-200 w-1/3 mb-2 rounded"></div>
        <div className="animate-pulse h-6 bg-gray-200 w-1/2 mb-2 rounded"></div>
        <div className="animate-pulse h-32 bg-gray-200 rounded"></div>
      </div>
    );

  return (
    <div className="max-w-5xl mx-auto p-8 space-y-8">
      <h1 className="text-3xl font-bold">Edit Vehicle</h1>

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Basic Info */}
        <div className="grid md:grid-cols-2 gap-6">
          <input
            type="text"
            placeholder="Vehicle Title (EN)"
            value={titleEn}
            onChange={(e) => setTitleEn(e.target.value)}
            className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500 outline-none"
            required
          />

          <select
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500 outline-none"
          >
            <option value="">Select Category</option>
            {categories.map((c) => (
              <option key={c._id} value={c._id}>
                {c.name.en}
              </option>
            ))}
          </select>
        </div>

        {/* Description */}
        <textarea
          placeholder="Vehicle Description (EN)"
          value={descEn}
          onChange={(e) => setDescEn(e.target.value)}
          className="w-full border border-gray-300 rounded-xl px-4 py-3 h-32 resize-none focus:ring-2 focus:ring-blue-500 outline-none"
        />

        {/* Specs */}
        <div className="grid md:grid-cols-3 gap-6">
          <input
            type="number"
            placeholder="Year"
            value={year}
            onChange={(e) => setYear(Number(e.target.value))}
            className="border border-gray-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500 outline-none"
          />
          <input
            type="text"
            placeholder="Fuel Type"
            value={fuel}
            onChange={(e) => setFuel(e.target.value)}
            className="border border-gray-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500 outline-none"
          />
          <input
            type="text"
            placeholder="Engine"
            value={engine}
            onChange={(e) => setEngine(e.target.value)}
            className="border border-gray-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500 outline-none"
          />
        </div>

        {/* Thumbnail Upload */}
        <div>
          <p className="font-semibold mb-3">Thumbnail</p>
          <label className="relative w-full h-64 border-2 border-dashed border-gray-300 rounded-2xl flex items-center justify-center cursor-pointer hover:border-blue-500 transition overflow-hidden">
            {thumbnailPreview ? (
              <img
                src={thumbnailPreview}
                alt="Thumbnail"
                className="absolute inset-0 w-full h-full object-cover"
              />
            ) : (
              <span className="text-gray-500">
                Click or drag thumbnail here
              </span>
            )}

            <input
              type="file"
              accept="image/*"
              onChange={(e) =>
                handleThumbnailChange(e.target.files?.[0] || null)
              }
              className="hidden"
            />
          </label>
        </div>

        {/* Gallery Upload */}
        <div>
          <p className="font-semibold mb-4 text-lg">Gallery</p>
          <div
            className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6"
            onDrop={handleDrop}
            onDragOver={handleDragOver}
          >
            {/* Existing Images */}
            {vehicle.gallery.map((img) => {
              const marked = removeGalleryIds.includes(img.publicId);
              return (
                <div key={img.publicId} className="relative group">
                  <img
                    src={img.url}
                    alt=""
                    className={`w-full h-36 object-cover rounded-2xl transition ${
                      marked ? "opacity-30 grayscale" : ""
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => toggleRemoveGallery(img.publicId)}
                    className={`absolute top-2 right-2 w-8 h-8 rounded-full flex items-center justify-center text-white text-sm transition ${
                      marked ? "bg-green-600" : "bg-red-600 hover:bg-red-700"
                    }`}
                  >
                    {marked ? "↺" : "×"}
                  </button>
                  {marked && (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="bg-red-600 text-white text-xs px-3 py-1 rounded-full">
                        Marked for removal
                      </span>
                    </div>
                  )}
                </div>
              );
            })}

            {/* New Images Preview */}
            {galleryPreview.slice(vehicle.gallery.length).map((url, idx) => (
              <div key={`new-${idx}`} className="relative group">
                <img
                  src={url}
                  alt=""
                  className="w-full h-36 object-cover rounded-2xl"
                />
              </div>
            ))}
          </div>

          {/* Upload New Images */}
          <label className="w-full h-36 border-2 border-dashed border-gray-300 rounded-2xl flex items-center justify-center cursor-pointer hover:border-blue-500 transition">
            <span className="text-gray-500">Click or drag new images here</span>
            <input
              type="file"
              multiple
              accept="image/*"
              onChange={(e) => handleGalleryChange(e.target.files)}
              className="hidden"
            />
          </label>

          {/* Progress */}
          {loading && (
            <div className="w-full bg-gray-200 h-2 rounded mt-2">
              <div
                className="bg-blue-600 h-2 rounded"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
          )}
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-xl font-semibold transition"
        >
          {loading ? `Updating... ${uploadProgress}%` : "Update Vehicle"}
        </button>
      </form>
    </div>
  );
}
