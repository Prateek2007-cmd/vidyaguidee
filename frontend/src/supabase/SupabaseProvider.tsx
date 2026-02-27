import React, { createContext, useContext, useEffect, useState } from "react";
import { Session } from "@supabase/supabase-js";
// Note: Supabase is no longer used. App now uses SQLite + JWT auth.
// This provider is kept for backward compatibility but is disabled.

interface SupabaseContextValue {
  session: Session | null;
  loading: boolean;
}

const SupabaseContext = createContext<SupabaseContextValue>({
  session: null,
  loading: false
});

export const SupabaseProvider = ({ children }: { children: React.ReactNode }) => {
  return <SupabaseContext.Provider value={{ session: null, loading: false }}>{children}</SupabaseContext.Provider>;
};

export const useSupabaseContext = () => useContext(SupabaseContext);

