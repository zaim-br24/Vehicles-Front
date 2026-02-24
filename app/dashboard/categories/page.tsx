"use client";

import { useEffect, useState } from "react";

interface Category {
  _id: string;
  name: { en: string };
  image: { url: string; publicId: string };
}

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [name, setName] = useState("");
  const [image, setImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const API = "http://localhost:5000/api/categories";

  // Fetch categories
  const fetchCategories = async () => {
    try {
      const res = await fetch(API);
      if (!res.ok) throw new Error("Failed to fetch categories");
      const data = await res.json();
      setCategories(data);
    } catch (error) {
      console.error("FETCH ERROR:", error);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  // Cleanup preview URL
  useEffect(() => {
    return () => {
      if (imagePreview?.startsWith("blob:")) {
        URL.revokeObjectURL(imagePreview);
      }
    };
  }, [imagePreview]);

  // Handle image selection
  const handleImageChange = (file: File | null) => {
    setImage(file);

    if (file) {
      const previewUrl = URL.createObjectURL(file);
      setImagePreview(previewUrl);
    } else {
      setImagePreview(null);
    }
  };

  // Reset form state
  const resetForm = () => {
    setName("");
    setImage(null);
    setImagePreview(null);
    setEditingId(null);
  };

  // Create or Update
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim()) return;
    if (!editingId && !image) return; // image required only for create

    const formData = new FormData();
    formData.append("name", JSON.stringify({ en: name }));
    if (image) formData.append("image", image);

    try {
      setLoading(true);

      const res = await fetch(editingId ? `${API}/${editingId}` : API, {
        method: editingId ? "PUT" : "POST",
        body: formData,
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || "Something went wrong");
      }

      await fetchCategories();
      resetForm();
    } catch (err) {
      console.error("SUBMIT ERROR:", err);
      alert("Failed to save category");
    } finally {
      setLoading(false);
    }
  };

  // Delete
  const handleDelete = async (id: string) => {
    if (!confirm("Delete this category?")) return;

    try {
      await fetch(`${API}/${id}`, { method: "DELETE" });
      fetchCategories();
    } catch (err) {
      console.error(err);
    }
  };

  // Start edit
  const handleEdit = (category: Category) => {
    setName(category.name.en);
    setEditingId(category._id);
    setImage(null); // important: reset new image
    setImagePreview(category.image?.url || null);
  };

  const isDisabled = loading || !name.trim() || (!editingId && !image);

  return (
    <div className="space-y-10">
      {/* Form */}
      <div className="bg-white p-6 rounded-xl shadow max-w-2xl">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold">
            {editingId ? "Edit Category" : "Add Category"}
          </h1>

          {editingId && (
            <button
              onClick={resetForm}
              className="text-sm text-gray-500 hover:text-black"
            >
              Cancel
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="text"
            placeholder="Category name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full border border-gray-300 p-2 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />

          <input
            type="file"
            accept="image/*"
            onChange={(e) => handleImageChange(e.target.files?.[0] || null)}
          />

          {imagePreview && (
            <img
              src={imagePreview}
              alt="Preview"
              className="w-32 h-32 object-cover rounded mt-2 border"
            />
          )}

          <button
            type="submit"
            disabled={isDisabled}
            className={`px-6 py-2 rounded text-white transition ${
              isDisabled
                ? "bg-gray-400 cursor-not-allowed"
                : "bg-blue-600 hover:bg-blue-700"
            }`}
          >
            {loading
              ? editingId
                ? "Updating..."
                : "Uploading..."
              : editingId
              ? "Update Category"
              : "Create Category"}
          </button>
        </form>
      </div>

      {/* Table */}
      <div className="bg-white p-6 rounded-xl shadow">
        <h2 className="text-xl font-bold mb-6">All Categories</h2>

        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-gray-300">
              <th className="py-2">Image</th>
              <th>Name</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {categories.map((cat) => (
              <tr key={cat._id} className="border-b border-gray-200">
                <td className="py-2">
                  <img
                    src={cat.image?.url}
                    alt=""
                    className="w-16 h-16 object-cover rounded"
                  />
                </td>
                <td>{cat.name?.en}</td>
                <td className="space-x-4">
                  <button
                    onClick={() => handleEdit(cat)}
                    className="text-blue-600 hover:bg-blue-100 px-2 py-1 rounded"
                  >
                    Edit
                  </button>

                  <button
                    onClick={() => handleDelete(cat._id)}
                    className="text-red-600 hover:bg-red-100 px-2 py-1 rounded"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {categories.length === 0 && (
          <p className="text-gray-500 mt-4">No categories found.</p>
        )}
      </div>
    </div>
  );
}
