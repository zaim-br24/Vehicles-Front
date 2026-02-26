"use client";

import { useEffect, useState, useRef } from "react";
import imageCompression from "browser-image-compression";

interface Category {
  _id: string;
  name: { en: string };
  image: { url: string; publicId: string };
}

export default function CategoriesPage() {
  const API = `${process.env.NEXT_PUBLIC_API_URL}/categories`;

  const fileInputRef = useRef<HTMLInputElement>(null);

  const [categories, setCategories] = useState<Category[]>([]);
  const [tableLoading, setTableLoading] = useState(true);

  const [name, setName] = useState("");
  const [image, setImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [loading, setLoading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [showForm, setShowForm] = useState(false);

  /* ---------------- FETCH ---------------- */
  const fetchCategories = async () => {
    try {
      setTableLoading(true);
      const res = await fetch(API);
      const data = await res.json();
      setCategories(data);
    } catch (err) {
      console.error(err);
    } finally {
      setTableLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  /* ---------------- IMAGE COMPRESSION ---------------- */
  const compressImage = async (file: File) => {
    return await imageCompression(file, {
      maxSizeMB: 1,
      maxWidthOrHeight: 1600,
      useWebWorker: true,
    });
  };

  const handleFile = async (file: File) => {
    const compressed = await compressImage(file);
    setImage(compressed);
    setImagePreview(URL.createObjectURL(compressed));
  };

  /* ---------------- RESET ---------------- */
  const resetForm = () => {
    setName("");
    setImage(null);
    setImagePreview(null);
    setEditingId(null);
    setShowForm(false);
    setUploadProgress(0);
  };

  /* ---------------- SUBMIT ---------------- */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    if (!editingId && !image) return;

    const formData = new FormData();
    formData.append("name", JSON.stringify({ en: name }));
    if (image) formData.append("image", image);

    setLoading(true);

    const xhr = new XMLHttpRequest();
    xhr.open(
      editingId ? "PUT" : "POST",
      editingId ? `${API}/${editingId}` : API
    );

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        const percent = (event.loaded / event.total) * 100;
        setUploadProgress(Math.round(percent));
      }
    };

    xhr.onload = async () => {
      setLoading(false);
      if (xhr.status === 200 || xhr.status === 201) {
        await fetchCategories();
        resetForm();
      } else {
        alert("Failed to save category");
      }
    };

    xhr.send(formData);
  };

  /* ---------------- DELETE ---------------- */
  const handleDelete = async (id: string) => {
    if (!confirm("Delete this category?")) return;
    await fetch(`${API}/${id}`, { method: "DELETE" });
    fetchCategories();
  };

  /* ---------------- EDIT ---------------- */
  const handleEdit = (category: Category) => {
    setName(category.name.en);
    setEditingId(category._id);
    setImagePreview(category.image?.url || null);
    setShowForm(true);
  };

  const isDisabled = loading || !name.trim() || (!editingId && !image);

  return (
    <div className="space-y-8">
      {/* ---------------- FORM ---------------- */}
      {showForm && (
        <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 animate-fade-in max-w-2xl">
          <div className="flex justify-between mb-6">
            <h1 className="text-2xl font-semibold">
              {editingId ? "Edit Category" : "Create Category"}
            </h1>
            <button
              onClick={resetForm}
              className="text-gray-400 hover:text-black"
            >
              Cancel
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <input
              type="text"
              placeholder="Category name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500"
              required
            />

            {/* Drag & Drop */}
            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                if (e.dataTransfer.files[0]) {
                  handleFile(e.dataTransfer.files[0]);
                }
              }}
              className="w-full h-48 border-2 border-dashed border-gray-300 rounded-2xl flex flex-col items-center justify-center hover:border-blue-500 transition relative"
            >
              {imagePreview ? (
                <img
                  src={imagePreview}
                  className="absolute inset-0 w-full h-full object-cover rounded-2xl"
                />
              ) : (
                <>
                  <p className="text-gray-400 mb-3">Drag & Drop Image</p>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg"
                  >
                    Browse File
                  </button>
                </>
              )}

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  if (e.target.files?.[0]) {
                    handleFile(e.target.files[0]);
                  }
                }}
              />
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
              disabled={isDisabled}
              className="w-full py-3 rounded-xl bg-blue-600 text-white hover:bg-blue-700 transition"
            >
              {loading
                ? `Uploading ${uploadProgress}%`
                : editingId
                ? "Update Category"
                : "Create Category"}
            </button>
          </form>
        </div>
      )}

      {/* ---------------- TABLE ---------------- */}
      <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
        <div className="flex justify-between mb-6">
          <h2 className="text-xl font-semibold">All Categories</h2>

          {!showForm && (
            <button
              onClick={() => setShowForm(true)}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg"
            >
              + Add Category
            </button>
          )}
        </div>

        {tableLoading ? (
          <div className="space-y-4">
            <div className="h-16 bg-gray-200 animate-pulse rounded-xl" />
            <div className="h-16 bg-gray-200 animate-pulse rounded-xl" />
            <div className="h-16 bg-gray-200 animate-pulse rounded-xl" />
          </div>
        ) : categories.length === 0 ? (
          <p className="text-gray-500">No categories found.</p>
        ) : (
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="py-3">Image</th>
                <th>Name</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {categories.map((cat) => (
                <tr key={cat._id} className="border-b border-gray-100">
                  <td className="py-3">
                    <img
                      src={cat.image?.url}
                      className="w-16 h-16 object-cover rounded-lg"
                    />
                  </td>
                  <td>{cat.name.en}</td>
                  <td className="space-x-2">
                    <button
                      onClick={() => handleEdit(cat)}
                      className="flex-1 text-center text-blue-600 p-2  rounded-xl bg-blue-100 hover:bg-blue-300 transition"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(cat._id)}
                      className="flex-1 text-center text-red-600 p-2 rounded-xl bg-red-100 hover:bg-red-300 transition"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
