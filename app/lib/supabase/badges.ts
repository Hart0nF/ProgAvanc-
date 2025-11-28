import { supabase } from "./supabase";

export function getBadgeUrl(badgeName: string) {
  const { data } = supabase.storage
    .from("badges")
    .getPublicUrl(badgeName);

  return data.publicUrl;
}
