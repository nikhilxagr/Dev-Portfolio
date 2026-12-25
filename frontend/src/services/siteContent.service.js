import { api } from "@/services/api";
import { CACHE_KEYS, dedupeAsync, writeCache } from "@/utils/clientCache";

export const getSiteContent = async () => {
  return dedupeAsync("site-content", async () => {
    const { data } = await api.get("/site-content");
    if (data?.data?.sections) {
      writeCache(CACHE_KEYS.SITE_CONTENT, data.data.sections);
    }
    return data;
  });
};
