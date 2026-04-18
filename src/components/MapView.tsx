"use client";

import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { useEffect, useRef, useState } from "react";
import { Group, CreateGroupInput, GroupIcon } from "@/types";
import AddGroupModal from "./AddGroupModal";
import GroupPopup from "./GroupPopup";
import { createRoot } from "react-dom/client";

const ICON_URL: Record<GroupIcon, string> = {
  home: "/icons/home.svg",
  church: "/icons/church.svg",
  users: "/icons/users.svg",
  heart: "/icons/heart.svg",
  star: "/icons/star.svg",
};

function makeIcon(icon: GroupIcon) {
  return L.icon({
    iconUrl: ICON_URL[icon],
    iconSize: [40, 52],
    iconAnchor: [20, 52],
    popupAnchor: [0, -54],
  });
}

interface Props {
  groups: Group[];
  currentUserId: string | null;
  onSave: (input: CreateGroupInput) => Promise<void>;
  onGroupDeleted: (id: string) => void;
}

export default function MapView({ groups, currentUserId, onSave, onGroupDeleted }: Props) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersRef = useRef<Map<string, { marker: L.Marker; root: ReturnType<typeof createRoot> }>>(new Map());
  const currentUserIdRef = useRef<string | null>(currentUserId);
  const [pendingLatLng, setPendingLatLng] = useState<{ lat: number; lng: number } | null>(null);

  // Keep ref in sync so the map click handler always sees the latest value
  useEffect(() => {
    currentUserIdRef.current = currentUserId;
  }, [currentUserId]);

  useEffect(() => {
    if (mapInstanceRef.current || !mapRef.current) return;

    const map = L.map(mapRef.current, {
      center: [19.4326, -99.1332],
      zoom: 12,
      zoomControl: true,
    });

    L.tileLayer("https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png", {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
      maxZoom: 19,
    }).addTo(map);

    map.on("click", (e: L.LeafletMouseEvent) => {
      if (!currentUserIdRef.current) return;
      setPendingLatLng({ lat: e.latlng.lat, lng: e.latlng.lng });
    });

    mapInstanceRef.current = map;
  }, []);

  // Sync markers when groups or auth state changes
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    const existingIds = new Set(markersRef.current.keys());
    const currentIds = new Set(groups.map((g) => g.id));

    for (const id of existingIds) {
      if (!currentIds.has(id)) {
        markersRef.current.get(id)?.marker.remove();
        markersRef.current.delete(id);
      }
    }

    for (const group of groups) {
      if (markersRef.current.has(group.id)) {
        // Re-render popup so delete button reflects current auth state
        const { marker, root } = markersRef.current.get(group.id)!;
        root.render(
          <GroupPopup
            group={group}
            currentUserId={currentUserId}
            onDelete={(id) => {
              marker.closePopup();
              onGroupDeleted(id);
            }}
          />
        );
        continue;
      }

      const marker = L.marker([group.lat, group.lng], {
        icon: makeIcon(group.icon),
      }).addTo(map);

      const container = document.createElement("div");
      const root = createRoot(container);
      root.render(
        <GroupPopup
          group={group}
          currentUserId={currentUserId}
          onDelete={(id) => {
            marker.closePopup();
            onGroupDeleted(id);
          }}
        />
      );

      marker.bindPopup(container, { maxWidth: 300 });
      markersRef.current.set(group.id, { marker, root });
    }
  }, [groups, onGroupDeleted, currentUserId]);

  return (
    <>
      <div ref={mapRef} className="w-full h-full" />
      {pendingLatLng && (
        <AddGroupModal
          lat={pendingLatLng.lat}
          lng={pendingLatLng.lng}
          onClose={() => setPendingLatLng(null)}
          onSave={async (input) => {
            await onSave(input);
            setPendingLatLng(null);
          }}
        />
      )}
    </>
  );
}
