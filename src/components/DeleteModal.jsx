import React from "react";

export default function DeleteModal({
  product,
  onCancel,
  onConfirm,
  loading,
}) {
  if (!product) return null;

  return (
    <div className="modal-overlay">
      <div className="modal">
        <h2>Xác nhận xóa sản phẩm</h2>

        <p>
          Bạn có chắc chắn muốn xóa sản phẩm
          <strong> {product.name}</strong> không?
        </p>

        <div className="modal-actions">
          <button
            className="btn-cancel"
            onClick={onCancel}
            disabled={loading}
          >
            Hủy
          </button>

          <button
            className="btn-delete"
            onClick={onConfirm}
            disabled={loading}
          >
            {loading ? "Đang xóa..." : "Đồng ý"}
          </button>
        </div>
      </div>
    </div>
  );
}