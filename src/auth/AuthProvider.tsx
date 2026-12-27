import { useEffect, useState, type ReactNode } from "react";
import type { User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { AuthContext } from "@/auth/AuthContext";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    const authEventReceived = { current: false };
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      authEventReceived.current = true;
      if (mounted) {
        setUser(session?.user ?? null);
        setError(null);
        setLoading(false);
      }
    });

    void supabase.auth.getSession().then(({ data, error: sessionError }) => {
      if (!mounted || authEventReceived.current) return;
      if (sessionError) {
        console.error("Failed to restore the Supabase session:", sessionError);
        setError(sessionError.message);
      } else {
        setUser(data.session?.user ?? null);
      }
      setLoading(false);
    }).catch((sessionError: unknown) => {
      if (!mounted || authEventReceived.current) return;
      console.error("Failed to restore the Supabase session:", sessionError);
      setError(sessionError instanceof Error ? sessionError.message : "Could not restore your session.");
      setLoading(false);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const signOut = async () => {
    const { error: signOutError } = await supabase.auth.signOut();
    if (signOutError) throw signOutError;
  };

  return (
    <AuthContext.Provider value={{ user, loading, error, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}
