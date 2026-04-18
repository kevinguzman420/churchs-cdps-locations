import { Group } from "@/types";
import Link from "next/link";

const ICON_EMOJI: Record<string, string> = {
  home: "🏠",
  church: "⛪",
  users: "👥",
  heart: "❤️",
  star: "⭐",
};

async function getGroup(id: string): Promise<Group | null> {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL ?? "http://localhost:3000";
  const res = await fetch(`${baseUrl}/api/groups/${id}`, { cache: "no-store" });
  if (!res.ok) return null;
  return res.json();
}

export default async function GroupPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const group = await getGroup(id);

  if (!group) {
    return (
      <main className="flex flex-col items-center justify-center min-h-screen gap-4">
        <p className="text-gray-500">Grupo no encontrado.</p>
        <Link href="/" className="text-blue-600 text-sm underline">
          Volver al mapa
        </Link>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-6">
      <div className="bg-white rounded-2xl shadow-lg max-w-sm w-full p-6 space-y-4">
        <div className="flex items-center gap-3">
          <span className="text-4xl">{ICON_EMOJI[group.icon]}</span>
          <h1 className="text-xl font-bold text-gray-800">{group.name}</h1>
        </div>

        <div className="space-y-2 text-sm text-gray-600">
          {group.address && (
            <p>
              <span className="font-medium">📍 Dirección:</span> {group.address}
            </p>
          )}
          <p>
            <span className="font-medium">🕐 Horario:</span> {group.schedule}
          </p>
          {group.details && (
            <p>
              <span className="font-medium">📝 Detalles:</span> {group.details}
            </p>
          )}
          <p className="text-xs text-gray-400">
            Ubicación: {group.lat.toFixed(5)}, {group.lng.toFixed(5)}
          </p>
        </div>

        <Link
          href={`https://maps.google.com/?q=${group.lat},${group.lng}`}
          target="_blank"
          rel="noopener noreferrer"
          className="block text-center bg-blue-600 text-white rounded-lg py-2 text-sm font-medium hover:bg-blue-700 transition-colors"
        >
          Abrir en Google Maps
        </Link>

        <Link href="/" className="block text-center text-xs text-gray-400 hover:text-gray-600">
          ← Ver todos los grupos
        </Link>
      </div>
    </main>
  );
}
