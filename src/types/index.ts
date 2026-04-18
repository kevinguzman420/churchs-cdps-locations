export type GroupIcon = "church" | "home" | "star" | "heart" | "users";

export interface Group {
  id: string;
  user_id: string | null;
  name: string;
  address: string;
  details: string;
  schedule: string; // e.g. "Lunes 7:00 PM"
  lat: number;
  lng: number;
  icon: GroupIcon;
  created_at: string;
}

export interface CreateGroupInput {
  name: string;
  address: string;
  details: string;
  schedule: string;
  lat: number;
  lng: number;
  icon: GroupIcon;
}
