"use client";

import { Group } from "@/types";
import { Copy, Check, Trash2 } from "lucide-react";
import { useState } from "react";

const ICON_EMOJI: Record<string, string> = {
  home: "🏠",
  church: "⛪",
  users: "👥",
  heart: "❤️",
  star: "⭐",
};

interface Props {
  group: Group;
  currentUserId: string | null;
  onDelete: (id: string) => void;
}

export default function GroupPopup({ group, currentUserId, onDelete }: Props) {
  const isOwner = !!currentUserId && currentUserId === group.user_id;
  const [copied, setCopied] = useState(false);

  const copyLink = async () => {
    const url = `${window.location.origin}/group/${group.id}`;
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-w-[220px] max-w-[280px]">
      <div className="flex items-center gap-2 mb-2">
        <span className="text-2xl">{ICON_EMOJI[group.icon]}</span>
        <h3 className="font-semibold text-gray-800 text-sm leading-tight">{group.name}</h3>
      </div>

      {group.address && (
        <p className="text-xs text-gray-500 mb-1">📍 {group.address}</p>
      )}
      <p className="text-xs text-gray-600 mb-1">🕐 {group.schedule}</p>
      {group.details && (
        <p className="text-xs text-gray-500 mb-3">{group.details}</p>
      )}

      <div className="flex gap-2">
        <button
          onClick={copyLink}
          className="flex items-center gap-1 text-xs bg-blue-600 text-white px-3 py-1.5 rounded-lg hover:bg-blue-700 transition-colors"
        >
          {copied ? <Check size={12} /> : <Copy size={12} />}
          {copied ? "Copiado" : "Copiar enlace"}
        </button>
        {isOwner && (
          <button
            onClick={() => onDelete(group.id)}
            className="flex items-center gap-1 text-xs border border-red-300 text-red-500 px-2 py-1.5 rounded-lg hover:bg-red-50 transition-colors"
          >
            <Trash2 size={12} />
          </button>
        )}
      </div>
    </div>
  );
}
