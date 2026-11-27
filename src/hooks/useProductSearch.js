import { useEffect, useState } from "react";
import api from "../api/axiosClient";

const SEARCH_DEBOUNCE_MS = 400;

export default function useProductSearch({
  q = "",
  category = "",
  status = "",
  page = 1,
}) {
  const query = q.trim();
  const currentPage = Number.isInteger(Number(page)) && Number(page) > 0
    ? Number(page)
    : 1;
  const [debouncedQuery, setDebouncedQuery] = useState(query);
  const [data, setData] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [requestVersion, setRequestVersion] = useState(0);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedQuery(query);
    }, SEARCH_DEBOUNCE_MS);

    return () => window.clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    let active = true;
    const controller = new AbortController();

    setData([]);
    setLoading(true);
    setError("");

    if (query !== debouncedQuery) {
      return () => {
        active = false;
        controller.abort();
      };
    }

    const params = {
      page: currentPage,
      limit: 10,
    };
    if (query) params.q = query;
    if (category) params.category = category;
    if (status) params.status = status;

    const loadProducts = async () => {
      try {
        const response = await api.get("/products", {
          params,
          signal: controller.signal,
        });
        const result = response.data;

        if (!Array.isArray(result?.data) || !Number.isFinite(Number(result.total))) {
          throw new Error("Dữ liệu sản phẩm trả về không hợp lệ.");
        }

        if (active) {
          setData(result.data);
          setTotal(Number(result.total));
        }
      } catch (requestError) {
        if (
          active &&
          !controller.signal.aborted &&
          requestError.code !== "ERR_CANCELED"
        ) {
          setError(
            requestError.response?.data?.message ||
            requestError.message ||
            "Không thể tải danh sách sản phẩm."
          );
        }
      } finally {
        if (active && !controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    loadProducts();

    return () => {
      active = false;
      controller.abort();
    };
  }, [
    query,
    debouncedQuery,
    category,
    status,
    currentPage,
    requestVersion,
  ]);

  return {
    data,
    total,
    loading,
    error,
    refresh: () => setRequestVersion((version) => version + 1),
  };
}
