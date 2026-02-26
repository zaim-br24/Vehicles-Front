"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import imageCompression from "browser-image-compression";

interface Category {
  _id: string;
  name: { en: string };
}

export default function CreateVehiclePage() {
  const router = useRouter();

  const thumbInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [specs, setSpecs] = useState({ year: "", fuel: "" });

  const [categories, setCategories] = useState<Category[]>([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState("");

  const [thumbnail, setThumbnail] = useState<File | null>(null);
  const [thumbnailPreview, setThumbnailPreview] = useState<string | null>(null);

  const [gallery, setGallery] = useState<File[]>([]);
  const [galleryPreview, setGalleryPreview] = useState<string[]>([]);

  const [loading, setLoading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  /* ---------------- FETCH CATEGORIES ---------------- */
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const API = `${process.env.NEXT_PUBLIC_API_URL}/categories`;

        const res = await fetch(API);
        const data = await res.json();
        setCategories(data);
      } catch (err) {
        console.error(err);
      } finally {
        setCategoriesLoading(false);
      }
    };
    fetchCategories();
  }, []);

  /* ---------------- IMAGE COMPRESSION ---------------- */
  const compressImage = async (file: File) => {
    return await imageCompression(file, {
      maxSizeMB: 1,
      maxWidthOrHeight: 1920,
      useWebWorker: true,
    });
  };

  /* ---------------- THUMBNAIL HANDLER ---------------- */
  const handleThumbnailFile = async (file: File) => {
    const compressed = await compressImage(file);
    setThumbnail(compressed);
    setThumbnailPreview(URL.createObjectURL(compressed));
  };

  /* ---------------- GALLERY HANDLER ---------------- */
  const handleGalleryFiles = async (files: FileList | File[]) => {
    const fileArray = Array.from(files);
    const compressedFiles = await Promise.all(
      fileArray.map((file) => compressImage(file)),
    );

    setGallery(compressedFiles);
    setGalleryPreview(compressedFiles.map((file) => URL.createObjectURL(file)));
  };

  /* ---------------- SUBMIT ---------------- */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!thumbnail || !selectedCategory) {
      alert("Fill required fields");
      return;
    }

    const formData = new FormData();
    formData.append("title", JSON.stringify({ en: title }));
    formData.append("description", JSON.stringify({ en: description }));
    formData.append("specs", JSON.stringify(specs));
    formData.append("category", selectedCategory);
    formData.append("thumbnail", thumbnail);

    gallery.forEach((file) => formData.append("gallery", file));

    setLoading(true);
    const API = `${process.env.NEXT_PUBLIC_API_URL}/vehicles`;
    const xhr = new XMLHttpRequest();
    xhr.open("POST", API);

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        const percent = (event.loaded / event.total) * 100;
        setUploadProgress(Math.round(percent));
      }
    };

    xhr.onload = () => {
      setLoading(false);

      try {
        const response = JSON.parse(xhr.responseText);

        if (xhr.status >= 200 && xhr.status < 300) {
          router.push("/dashboard/vehicles");
        } else {
          alert(response.message || "Upload failed");
        }
      } catch {
        alert("Unexpected server response");
      }
    };

    xhr.send(formData);
  };

  return (
    <div className="max-w-4xl mx-auto p-8 bg-white rounded-2xl shadow-sm border border-gray-100 animate-fade-in">
      <h1 className="text-3xl font-semibold mb-8">Create Vehicle</h1>

      <form onSubmit={handleSubmit} className="space-y-6">
        <input
          type="text"
          placeholder="Vehicle Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500"
          required
        />

        <textarea
          placeholder="Vehicle Description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500"
          required
        />

        <div className="grid grid-cols-2 gap-4">
          <input
            type="number"
            placeholder="Year"
            value={specs.year}
            onChange={(e) => setSpecs({ ...specs, year: e.target.value })}
            className="px-4 py-3 rounded-xl border border-gray-200"
            required
          />
          <input
            type="text"
            placeholder="Fuel"
            value={specs.fuel}
            onChange={(e) => setSpecs({ ...specs, fuel: e.target.value })}
            className="px-4 py-3 rounded-xl border border-gray-200"
            required
          />
        </div>

        {categoriesLoading ? (
          <div className="h-12 bg-gray-200 animate-pulse rounded-xl"></div>
        ) : (
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="w-full px-4 py-3 rounded-xl border border-gray-200"
            required
          >
            <option value="">Select Category</option>
            {categories.map((cat) => (
              <option key={cat._id} value={cat._id}>
                {cat.name.en}
              </option>
            ))}
          </select>
        )}

        {/* Thumbnail */}
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            if (e.dataTransfer.files[0]) {
              handleThumbnailFile(e.dataTransfer.files[0]);
            }
          }}
          className="w-full h-48 border-2 border-dashed border-gray-300 rounded-2xl flex flex-col items-center justify-center hover:border-blue-500 transition relative"
        >
          {thumbnailPreview ? (
            <img
              src={thumbnailPreview}
              className="absolute inset-0 w-full h-full object-cover rounded-2xl"
            />
          ) : (
            <>
              <p className="text-gray-400 mb-3">Drag & Drop Thumbnail</p>
              <button
                type="button"
                onClick={() => thumbInputRef.current?.click()}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg"
              >
                Browse File
              </button>
            </>
          )}

          <input
            ref={thumbInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              if (e.target.files?.[0]) {
                handleThumbnailFile(e.target.files[0]);
              }
            }}
          />
        </div>

        {/* Gallery */}
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            handleGalleryFiles(e.dataTransfer.files);
          }}
          className="w-full h-40 border-2 border-dashed border-gray-300 rounded-2xl flex flex-col items-center justify-center hover:border-blue-500 transition"
        >
          <p className="text-gray-400 mb-3">Drag & Drop Gallery Images</p>
          <button
            type="button"
            onClick={() => galleryInputRef.current?.click()}
            className="px-4 py-2 bg-gray-800 text-white rounded-lg"
          >
            Browse Files
          </button>

          <input
            ref={galleryInputRef}
            type="file"
            multiple
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              if (e.target.files) {
                handleGalleryFiles(e.target.files);
              }
            }}
          />
        </div>

        <div className="flex gap-3 flex-wrap">
          {galleryPreview.map((src, i) => (
            <img key={i} src={src} className="h-24 rounded-lg object-cover" />
          ))}
        </div>

        {loading && (
          <div className="w-full bg-gray-200 rounded-full h-3">
            <div
              className="bg-blue-600 h-3 rounded-full transition-all"
              style={{ width: `${uploadProgress}%` }}
            />
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 rounded-xl bg-blue-600 text-white"
        >
          {loading ? `Uploading ${uploadProgress}%` : "Create Vehicle"}
        </button>
      </form>
    </div>
  );
}
