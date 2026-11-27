import api from "./axiosClient";

// Lấy danh sách sản phẩm
export const getProducts = (params = {}) => {
  return api.get("/products", { params });
};

// Lấy chi tiết sản phẩm
export const getProductById = (id) => {
  return api.get(`/products/${id}`);
};

// Lấy danh mục
export const getCategories = () => {
  return api.get("/categories");
};

// Thêm sản phẩm
export const createProduct = (data) => {
  return api.post("/products", data);
};

// Cập nhật sản phẩm
export const updateProduct = (id, data) => {
  return api.put(`/products/${id}`, data);
};

// Xóa sản phẩm
export const deleteProduct = (id) => {
  return api.delete(`/products/${id}`);
};