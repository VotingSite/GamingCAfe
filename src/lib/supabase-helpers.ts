import { supabase as supabaseClient } from "@/integrations/supabase/client";

// Temporary workaround for Supabase type generation issues
// This helper bypasses TypeScript errors when the types file is out of sync

export const supabaseFrom = (table: string) => {
  // @ts-expect-error - Bypassing type check for generated types
  return supabaseClient.from(table);
};

export const supabase = new Proxy(supabaseClient, {
  get(target, prop) {
    if (prop === 'from') {
      return (table: string) => {
        // @ts-expect-error - Bypassing type check for generated types
        return target.from(table);
      };
    }
    return target[prop as keyof typeof target];
  }
});
