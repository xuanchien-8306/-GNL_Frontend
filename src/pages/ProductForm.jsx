
import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  getProductById,
  getCategories,
  createProduct,
  updateProduct,
} from "../api/products";

export default function ProductForm() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = Boolean(id);

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    name: "",
    sku: "",
    category: "",
    price: "",
    stock: "",
    status: "active",
  });

  // Lấy danh mục và thông tin sản phẩm khi sửa
  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        setError("");

        const categoryResponse = await getCategories();
        setCategories(categoryResponse.data);

        if (isEdit) {
          const productResponse = await getProductById(id);
          const product = productResponse.data;

          setForm({
            name: product.name || "",
            sku: product.sku || "",
            category: product.category || "",
            price: product.price ?? "",
            stock: product.stock ?? "",
            status: product.status || "active",
          });
        }
      } catch (err) {
        setError(
          err.response?.data?.message ||
          "Không thể tải thông tin sản phẩm."
        );
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [id, isEdit]);

  // Cập nhật dữ liệu khi nhập
  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Kiểm tra dữ liệu
  const validateForm = () => {
    if (form.name.trim().length < 3 || form.name.trim().length > 100) {
      return "Tên sản phẩm phải từ 3 đến 100 ký tự.";
    }

    if (!/^[A-Z]{3}-\d{4}$/.test(form.sku.trim())) {
      return "SKU phải có dạng ABC-1234 (ví dụ KEY-0001).";
    }

    if (!form.category) {
      return "Vui lòng chọn danh mục.";
    }

    if (Number(form.price) <= 0 || form.price === "") {
      return "Giá sản phẩm phải lớn hơn 0.";
    }

    if (
      form.stock === "" ||
      !Number.isInteger(Number(form.stock)) ||
      Number(form.stock) < 0
    ) {
      return "Số lượng tồn kho phải là số nguyên không âm.";
    }

    return "";
  };

  // Lưu sản phẩm
  const handleSubmit = async (e) => {
    e.preventDefault();

    const validationError = validateForm();

    if (validationError) {
      setError(validationError);
      return;
    }

    const productData = {
      name: form.name.trim(),
      sku: form.sku.trim(),
      category: form.category,
      price: Number(form.price),
      stock: Number(form.stock),
      status: form.status,
    };

    try {
      setSaving(true);
      setError("");

      if (isEdit) {
        await updateProduct(id, productData);
      } else {
        await createProduct(productData);
      }

      navigate("/products", {
        state: {
          message: isEdit
            ? "Đã cập nhật sản phẩm"
            : "Đã thêm sản phẩm",
        },
      });
    } catch (err) {
      const status = err.response?.status;
      const message = err.response?.data?.message;

      if (status === 409) {
        setError("SKU đã tồn tại. Vui lòng nhập SKU khác.");
      } else {
        setError(message || "Không thể lưu sản phẩm. Vui lòng thử lại.");
      }
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="page-container">Đang tải dữ liệu...</div>;
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h2>{isEdit ? "Cập nhật sản phẩm" : "Thêm sản phẩm"}</h2>
          <p>
            {isEdit
              ? "Chỉnh sửa thông tin sản phẩm"
              : "Nhập thông tin sản phẩm mới"}
          </p>
        </div>
      </div>

      <form className="product-form" onSubmit={handleSubmit}>
        {error && (
          <div className="form-error">
            {error}
          </div>
        )}

        <div className="form-group">
          <label>Tên sản phẩm *</label>
          <input
            type="text"
            name="name"
            value={form.name}
            onChange={handleChange}
            placeholder="Nhập tên sản phẩm"
            required
          />
        </div>

        <div className="form-group">
          <label>Mã SKU *</label>
          <input
            type="text"
            name="sku"
            value={form.sku}
            onChange={handleChange}
            placeholder="Ví dụ: KEY-0001"
            required
          />
        </div>

        <div className="form-group">
          <label>Danh mục *</label>
          <select
            name="category"
            value={form.category}
            onChange={handleChange}
            required
          >
            <option value="">-- Chọn danh mục --</option>

            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>Giá sản phẩm (VNĐ) *</label>
            <input
              type="number"
              name="price"
              min="1"
              value={form.price}
              onChange={handleChange}
              placeholder="Nhập giá"
              required
            />
          </div>

          <div className="form-group">
            <label>Số lượng tồn kho *</label>
            <input
              type="number"
              name="stock"
              min="0"
              step="1"
              value={form.stock}
              onChange={handleChange}
              placeholder="Nhập số lượng"
              required
            />
          </div>
        </div>

        <div className="form-group">
          <label>Trạng thái *</label>
          <select
            name="status"
            value={form.status}
            onChange={handleChange}
          >
            <option value="active">Đang bán</option>
            <option value="inactive">Ngừng bán</option>
          </select>
        </div>

        <div className="form-actions">
          <button
            type="button"
            className="btn-cancel"
            onClick={() => navigate("/products")}
          >
            Hủy
          </button>

          <button
            type="submit"
            className="btn-submit"
            disabled={saving}
          >
            {saving
              ? "Đang lưu..."
              : isEdit
                ? "Cập nhật sản phẩm"
                : "Thêm sản phẩm"}
          </button>
        </div>
      </form>
    </div>
  );
}
