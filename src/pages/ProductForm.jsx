
import React, { useEffect, useState } from "react";
import {
  getProductById,
  getCategories,
  createProduct,
  updateProduct,
} from "../api/products";

export default function ProductForm({ id, onClose, onSuccess }) {
  const isEdit = Boolean(id);

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});

  const [form, setForm] = useState({
    name: "",
    sku: "",
    category: "",
    price: "",
    stock: "",
    status: "active",
  });

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  // Lấy danh mục và thông tin sản phẩm khi sửa
  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        setError("");
        setFieldErrors({});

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
        setError(err.response?.status === 404
          ? "Sản phẩm không tồn tại."
          : err.response?.data?.message || "Không thể tải thông tin sản phẩm.");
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
    setFieldErrors((prev) => ({ ...prev, [name]: "" }));
    setError("");
  };

  // Kiểm tra dữ liệu
  const validateForm = () => {
    const errors = {};

    if (form.name.trim().length < 3 || form.name.trim().length > 100) {
      errors.name = "Tên sản phẩm phải từ 3 đến 100 ký tự.";
    }

    if (!/^[A-Z]{3}-\d{4}$/.test(form.sku.trim())) {
      errors.sku = "SKU phải có dạng ABC-1234 (ví dụ KEY-0001).";
    }

    if (!form.category) {
      errors.category = "Vui lòng chọn danh mục.";
    }

    if (Number(form.price) <= 0 || form.price === "") {
      errors.price = "Giá sản phẩm phải lớn hơn 0.";
    }

    if (
      form.stock === "" ||
      !Number.isInteger(Number(form.stock)) ||
      Number(form.stock) < 0
    ) {
      errors.stock = "Số lượng tồn kho phải là số nguyên không âm.";
    }

    return errors;
  };

  // Lưu sản phẩm
  const handleSubmit = async (e) => {
    e.preventDefault();

    const validationErrors = validateForm();

    if (Object.keys(validationErrors).length > 0) {
      setFieldErrors(validationErrors);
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

      onSuccess(isEdit ? "Đã cập nhật sản phẩm" : "Đã thêm sản phẩm");
    } catch (err) {
      const status = err.response?.status;
      const message = err.response?.data?.message;

      if (status === 409) {
        setFieldErrors((prev) => ({
          ...prev,
          sku: "SKU đã tồn tại. Vui lòng nhập SKU khác.",
        }));
      } else if (status === 404) {
        setError("Sản phẩm không tồn tại.");
      } else {
        setError(message || "Không thể lưu sản phẩm. Vui lòng thử lại.");
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="product-form-overlay"
      onClick={onClose}
      role="presentation"
    >
      <section
        className="product-form-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="product-form-title"
        onClick={(event) => event.stopPropagation()}
      >
        <header className="product-form-header">
          <h2 id="product-form-title">
            {isEdit ? "Cập nhật sản phẩm" : "Thêm sản phẩm"}
          </h2>
          <button
            type="button"
            className="product-form-close"
            onClick={onClose}
            aria-label="Đóng"
          >
            ×
          </button>
        </header>

        {loading ? (
          <div className="product-form-loading">Đang tải dữ liệu...</div>
        ) : (
          <form className="product-form" onSubmit={handleSubmit}>
            {error && <div className="form-error" role="alert">{error}</div>}

            <div className="form-group">
              <label htmlFor="product-name">Tên sản phẩm *</label>
              <input
                id="product-name"
                type="text"
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Nhập tên sản phẩm"
                aria-invalid={Boolean(fieldErrors.name)}
                aria-describedby={fieldErrors.name ? "product-name-error" : undefined}
                required
              />
              {fieldErrors.name && <span className="field-error" id="product-name-error">{fieldErrors.name}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="product-sku">Mã SKU *</label>
              <input
                id="product-sku"
                type="text"
                name="sku"
                value={form.sku}
                onChange={handleChange}
                placeholder="Ví dụ: KEY-0001"
                aria-invalid={Boolean(fieldErrors.sku)}
                aria-describedby={fieldErrors.sku ? "product-sku-error" : undefined}
                required
              />
              {fieldErrors.sku && <span className="field-error" id="product-sku-error">{fieldErrors.sku}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="product-category">Danh mục *</label>
              <select
                id="product-category"
                name="category"
                value={form.category}
                onChange={handleChange}
                aria-invalid={Boolean(fieldErrors.category)}
                aria-describedby={fieldErrors.category ? "product-category-error" : undefined}
                required
              >
                <option value="">-- Chọn danh mục --</option>

                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
              {fieldErrors.category && <span className="field-error" id="product-category-error">{fieldErrors.category}</span>}
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="product-price">Giá sản phẩm (VNĐ) *</label>
                <input
                  id="product-price"
                  type="number"
                  name="price"
                  min="1"
                  value={form.price}
                  onChange={handleChange}
                  placeholder="Nhập giá"
                  aria-invalid={Boolean(fieldErrors.price)}
                  aria-describedby={fieldErrors.price ? "product-price-error" : undefined}
                  required
                />
                {fieldErrors.price && <span className="field-error" id="product-price-error">{fieldErrors.price}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="product-stock">Số lượng tồn kho *</label>
                <input
                  id="product-stock"
                  type="number"
                  name="stock"
                  min="0"
                  step="1"
                  value={form.stock}
                  onChange={handleChange}
                  placeholder="Nhập số lượng"
                  aria-invalid={Boolean(fieldErrors.stock)}
                  aria-describedby={fieldErrors.stock ? "product-stock-error" : undefined}
                  required
                />
                {fieldErrors.stock && <span className="field-error" id="product-stock-error">{fieldErrors.stock}</span>}
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="product-status">Trạng thái *</label>
              <select
                id="product-status"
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
                onClick={onClose}
              >
                Hủy
              </button>

              <button
                type="submit"
                className="btn-submit"
                disabled={saving || loading}
              >
                {saving ? "Đang lưu..." : "Lưu"}
              </button>
            </div>
          </form>
        )}
      </section>
    </div>
  );
}
