import { mainSupabase } from "@/lib/supabase";

export const fetchDashboardData = async (endPoint: string) => {
  try {
    const getData = await mainSupabase.from(endPoint).select("*");
    return getData;
  } catch (error) {
    if (error instanceof Error) {
      throw new Error();
    }
  }
};
