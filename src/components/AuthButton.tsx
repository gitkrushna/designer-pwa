import { LogIn, LogOut } from "lucide-react";
import { useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { supabase } from "../lib/supabase";

export function AuthButton() {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    void supabase.auth.getUser().then(({ data }) => setUser(data.user));

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  async function handleClick() {
    if (user) {
      await supabase.auth.signOut();
      return;
    }

    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: window.location.origin },
    });

    if (error) window.alert(error.message);
  }

  return (
    <button
      className="preference-button language-button"
      type="button"
      onClick={() => void handleClick()}
    >
      {user ? <LogOut size={16} /> : <LogIn size={16} />}
      {user ? "Sign out" : "Sign in"}
    </button>
  );
}