"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { Group, CreateGroupInput } from "@/types";
import { supabase } from "@/lib/supabase";
import type { User } from "@supabase/supabase-js";
import AuthModal from "@/components/AuthModal";
import { LogOut } from "lucide-react";

const MapView = dynamic(() => import("@/components/MapView"), { ssr: false });

export default function Home() {
  const [groups, setGroups] = useState<Group[]>([]);
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authOpen, setAuthOpen] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      setAuthLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      if (session) setAuthOpen(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    fetch("/api/groups")
      .then((r) => r.json())
      .then(setGroups)
      .catch(console.error);
  }, []);

  const handleGroupAdded = (g: Group) => setGroups((prev) => [g, ...prev]);

  const handleSave = async (input: CreateGroupInput) => {
    if (!user) return;
    const { data, error } = await supabase
      .from("groups")
      .insert([input])
      .select()
      .single();
    if (error) throw new Error(error.message);
    if (data) handleGroupAdded(data as Group);
  };

  const handleGroupDeleted = async (id: string) => {
    await supabase.from("groups").delete().eq("id", id);
    setGroups((prev) => prev.filter((g) => g.id !== id));
  };

  return (
    <main className="flex flex-col h-screen">
      <header className="flex items-center gap-3 px-5 py-3 bg-white border-b shadow-sm z-10">
        <span className="text-2xl">⛪</span>
        <div>
          <h1 className="text-base font-bold text-gray-800 leading-tight">Casas de Paz</h1>
          <p className="text-xs text-gray-400">
            {user ? "Toca el mapa para agregar un grupo" : "Inicia sesión para agregar grupos"}
          </p>
        </div>

        <div className="ml-auto flex items-center gap-2">
          <span className="text-xs bg-blue-50 text-blue-600 px-2 py-1 rounded-full font-medium">
            {groups.length} {groups.length === 1 ? "grupo" : "grupos"}
          </span>

          {!authLoading && (
            user ? (
              <div className="flex items-center gap-2">
                <span className="text-xs text-gray-500 max-w-[140px] truncate hidden sm:inline">
                  {user.email}
                </span>
                <button
                  onClick={() => supabase.auth.signOut()}
                  title="Cerrar sesión"
                  className="flex items-center gap-1 text-xs border border-gray-200 rounded-lg px-2 py-1.5 text-gray-600 hover:bg-gray-50 transition-colors"
                >
                  <LogOut size={14} />
                </button>
              </div>
            ) : (
              <button
                onClick={() => setAuthOpen(true)}
                className="text-xs bg-blue-600 text-white px-3 py-1.5 rounded-lg hover:bg-blue-700 transition-colors font-medium"
              >
                Entrar
              </button>
            )
          )}
        </div>
      </header>

      <div className="flex-1 relative">
        <MapView
          groups={groups}
          currentUserId={user?.id ?? null}
          onSave={handleSave}
          onGroupDeleted={handleGroupDeleted}
        />
      </div>

      {authOpen && <AuthModal onClose={() => setAuthOpen(false)} />}
    </main>
  );
}
