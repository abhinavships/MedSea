import apiClient from "./api.js";

export async function searchICD(query) {
  // Client-side callers should handle empty queries
  try {
    const res = await apiClient.get('/api/icd', { params: { query } });
    return res;
  } catch (err) {
    throw err;
  }
}

export default { searchICD };
