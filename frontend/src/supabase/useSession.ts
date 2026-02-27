import { useSupabaseContext } from "./SupabaseProvider";

export const useSession = () => {
  const { session, loading } = useSupabaseContext();
  return { session, sessionLoading: loading };
};

