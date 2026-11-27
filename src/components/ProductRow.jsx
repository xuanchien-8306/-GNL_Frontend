import React from "react";
import { useNavigate } from "react-router-dom";
import { categoryNames } from "../data/sample";

export default function ProductRow({ product, onDelete }) {
  const navigate = useNavigate();

  const isActive = product.status === "active";

  return (
    <tr>
      {/* Tên sản phẩm */}
      <td>{product.name}</td>

      {/* Mã SKU */}
      <td>{product.sku}</td>

      {/* Danh mục tiếng Việt */}
      <td>
        {categoryNames[product.category] || "Không xác định"}
      </td>

      {/* Giá */}
      <td>
        {Number(product.price).toLocaleString("vi-VN")} đ
      </td>

      {/* Tồn kho */}
      <td>
        {product.stock === 0 ? (
          <span className="out-stock">Hết hàng</span>
        ) : (
          product.stock
        )}
      </td>

      {/* Trạng thái */}
      <td>
        <span
          className={`status ${
            isActive ? "selling" : "stopped"
          }`}
        >
          {isActive ? "Đang bán" : "Ngừng bán"}
        </span>
      </td>

      {/* Thao tác */}
      <td>
        <div className="action-buttons">
          <button
            className="btn-edit"
            onClick={() =>
              navigate(`/products/${product.id}/edit`)
            }
          >
            Sửa
          </button>

          <button
            className="btn-delete"
            onClick={() => onDelete(product)}
          >
            Xóa
          </button>
        </div>
      </td>
    </tr>
  );
}