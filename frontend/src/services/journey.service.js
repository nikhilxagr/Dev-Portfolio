import { api } from "@/services/api";
import { CACHE_KEYS, dedupeAsync, writeCache } from "@/utils/clientCache";

export const getJourneyEntries = async (params = {}) => {
  const paramKey = JSON.stringify(params || {});
  return dedupeAsync(`journey:${paramKey}`, async () => {
    const { data } = await api.get("/journey", { params });
    if (Array.isArray(data?.data)) {
      writeCache(CACHE_KEYS.JOURNEY, data.data);
    }
    return data;
  });
};
