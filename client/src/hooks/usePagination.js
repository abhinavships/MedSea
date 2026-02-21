// src/hooks/usePagination.js
import { useState } from "react";

export function usePagination(items, perPage = 5) {
  const [page, setPage] = useState(1);

  const totalPages = Math.ceil(items.length / perPage);
  const paged = items.slice((page - 1) * perPage, page * perPage);

  const reset = () => setPage(1);

  return { page, setPage, paged, totalPages, reset };
}
