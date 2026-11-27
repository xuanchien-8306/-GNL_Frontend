import React, { useCallback, useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import ProductTable from "../components/ProductTable";
import DeleteModal from "../components/DeleteModal";
import Toast from "../components/Toast";

import {
  getProducts,
  deleteProduct,
} from "../api/products";

export default function Product() {
  const navigate = useNavigate();
  const location = useLocation();

  const [products, setProducts] = useState([]);
  const [total, setTotal] = useState(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedProduct, setSelectedProduct] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const [toast, setToast] = useState("");

  // Lấy danh sách sản phẩm từ API
  const loadProducts = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getProducts({
        page: 1,
        limit: 10,
      });

      setProducts(response.data.data);
      setTotal(response.data.total);

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Không thể tải danh sách sản phẩm"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  // Nhận thông báo khi quay về từ trang thêm hoặc sửa
  useEffect(() => {
    if (location.state?.toast) {
      setToast(location.state.toast);

      navigate("/products", {
        replace: true,
        state: null,
      });
    }
  }, [location.state, navigate]);

  // Mở modal xóa
  const handleDeleteClick = (product) => {
    setSelectedProduct(product);
  };

  // Hủy xóa
  const handleCancelDelete = () => {
    if (deleting) return;

    setSelectedProduct(null);
  };

  // Xác nhận xóa
  const handleConfirmDelete = async () => {
    if (!selectedProduct || deleting) return;

    try {
      setDeleting(true);

      await deleteProduct(selectedProduct.id);

      setProducts((prev) =>
        prev.filter(
          (product) => product.id !== selectedProduct.id
        )
      );

      setTotal((prev) => prev - 1);

      setSelectedProduct(null);
      setToast("Đã xóa sản phẩm");

    } catch (err) {
      setToast(
        err.response?.data?.message ||
        "Xóa sản phẩm thất bại"
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="product-page">

      {/* Header */}
      <header className="header">
        <h3>OfficeMart Admin</h3>
      </header>

      {/* Nội dung */}
      <main className="container">

        <div className="page-heading">
          <h1>Sản phẩm</h1>

          <button
            className="btn-add"
            onClick={() => navigate("/products/new")}
          >
            Thêm sản phẩm
          </button>
        </div>

        {/* Tổng số sản phẩm */}
        <p className="product-total">
          Tổng số: {total} sản phẩm
        </p>

        {/* Danh sách */}
        {loading ? (
          <div className="loading">
            Đang tải danh sách sản phẩm...
          </div>
        ) : error ? (
          <div className="error-message">
            {error}
            <button onClick={loadProducts}>
              Thử lại
            </button>
          </div>
        ) : (
          <ProductTable
            products={products}
            onDelete={handleDeleteClick}
          />
        )}

      </main>

      {/* Modal xác nhận xóa */}
      <DeleteModal
        product={selectedProduct}
        loading={deleting}
        onCancel={handleCancelDelete}
        onConfirm={handleConfirmDelete}
      />

      {/* Thông báo */}
      <Toast
        message={toast}
        onClose={() => setToast("")}
      />

    </div>
  );
}