import React, { useEffect, useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";

import ProductTable from "../components/ProductTable";
import DeleteModal from "../components/DeleteModal";
import Toast from "../components/Toast";
import ProductForm from "./ProductForm";

import {
  getCategories,
  deleteProduct,
} from "../api/products";
import useProductSearch from "../hooks/useProductSearch";

export default function Product() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const addProduct = location.pathname === "/products/new";
  const editMatch = location.pathname.match(/^\/products\/([^/]+)\/edit\/?$/);
  const editingProductId = editMatch ? editMatch[1] : null;
  const formOpen = addProduct || Boolean(editingProductId);

  const search = searchParams.get("q") || "";
  const category = searchParams.get("category") || "";
  const status = searchParams.get("status") || "";
  const requestedPage = Number(searchParams.get("page") || 1);
  const page = Number.isInteger(requestedPage) && requestedPage > 0
    ? requestedPage
    : 1;
  const {
    data: products,
    total,
    loading,
    error,
    refresh: refreshProducts,
  } = useProductSearch({ q: search, category, status, page });

  const [selectedProduct, setSelectedProduct] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const [toast, setToast] = useState("");
  const [categories, setCategories] = useState([]);
  const [categoriesError, setCategoriesError] = useState("");
  const [searchInput, setSearchInput] = useState(search);

  useEffect(() => {
    let active = true;

    getCategories()
      .then((response) => {
        if (active) setCategories(response.data);
      })
      .catch((err) => {
        if (active) {
          setCategoriesError(
            err.response?.data?.message || "Không thể tải danh mục sản phẩm."
          );
        }
      });

    return () => {
      active = false;
    };
  }, []);

  // Nhận thông báo khi quay về từ trang thêm hoặc sửa
  useEffect(() => {
    if (location.state?.toast || location.state?.message) {
      setToast(location.state.toast || location.state.message);

      navigate("/products", {
        replace: true,
        state: null,
      });
    }
  }, [location.state, navigate]);

  useEffect(() => {
    setSearchInput(search);
  }, [search]);

  useEffect(() => {
    const pageParam = searchParams.get("page");
    if (pageParam !== null && page !== requestedPage) {
      setSearchParams((current) => {
        current.set("page", String(page));
        return current;
      }, { replace: true });
    }
  }, [page, requestedPage, searchParams, setSearchParams]);

  const totalPages = Math.ceil(total / 10);
  const pageCount = Math.max(1, totalPages);
  const displayedPage = Math.min(page, pageCount);

  useEffect(() => {
    if (!loading && page > pageCount) {
      setSearchParams((current) => {
        current.set("page", String(pageCount));
        return current;
      }, { replace: true });
    }
  }, [loading, page, pageCount, setSearchParams]);

  const updateFilters = (updates, { replace = false, resetPage = true } = {}) => {
    setSearchParams((current) => {
      Object.entries(updates).forEach(([key, value]) => {
        if (value) current.set(key, value);
        else current.delete(key);
      });
      if (resetPage) current.set("page", "1");
      return current;
    }, { replace });
  };

  const handleSearchChange = (event) => {
    const value = event.target.value;
    setSearchInput(value);
    updateFilters({ q: value }, { replace: true });
  };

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
      refreshProducts();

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

        <div className="product-filters">
          <input
            type="search"
            data-testid="search-input"
            aria-label="Tìm theo tên sản phẩm hoặc SKU"
            placeholder="Tìm theo tên sản phẩm hoặc SKU"
            value={searchInput}
            onChange={handleSearchChange}
          />

          <select
            data-testid="category-filter"
            aria-label="Lọc theo danh mục"
            value={category}
            onChange={(event) => updateFilters({ category: event.target.value })}
          >
            <option value="">Tất cả danh mục</option>
            {categories.map((item) => (
              <option key={item.id} value={item.id}>{item.name}</option>
            ))}
          </select>

          <select
            data-testid="status-filter"
            aria-label="Lọc theo trạng thái"
            value={status}
            onChange={(event) => updateFilters({ status: event.target.value })}
          >
            <option value="">Tất cả trạng thái</option>
            <option value="active">Đang bán</option>
            <option value="inactive">Ngừng bán</option>
          </select>
        </div>

        {categoriesError && (
          <p className="filter-error" role="alert">{categoriesError}</p>
        )}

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
            <button onClick={refreshProducts}>
              Thử lại
            </button>
          </div>
        ) : (
          <ProductTable
            products={products}
            onEdit={(product) => navigate(`/products/${product.id}/edit`)}
            onDelete={handleDeleteClick}
          />
        )}

        <nav className="pagination" data-testid="pagination" aria-label="Phân trang">
          <button
            type="button"
            data-testid="page-prev"
            disabled={displayedPage <= 1 || loading}
            onClick={() => updateFilters(
              { page: String(displayedPage - 1) },
              { resetPage: false }
            )}
          >
            Trước
          </button>
          <span data-testid="page-current">{displayedPage} / {pageCount}</span>
          <button
            type="button"
            data-testid="page-next"
            disabled={displayedPage >= pageCount || loading}
            onClick={() => updateFilters(
              { page: String(displayedPage + 1) },
              { resetPage: false }
            )}
          >
            Sau
          </button>
        </nav>

      </main>

      {formOpen && (
        <ProductForm
          key={editingProductId || "new"}
          id={editingProductId}
          onClose={() => navigate({ pathname: "/products", search: location.search })}
          onSuccess={(message) => {
            navigate({ pathname: "/products", search: location.search }, { replace: true });
            refreshProducts();
            setToast(message);
          }}
        />
      )}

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