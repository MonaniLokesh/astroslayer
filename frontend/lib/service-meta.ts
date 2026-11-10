import { Briefcase, Heart, Orbit, type LucideIcon } from "lucide-react";

export const SERVICE_ICON: Record<string, LucideIcon> = {
  "birth-chart": Orbit,
  career: Briefcase,
  compatibility: Heart,
};

export const MODE_LABEL: Record<string, string> = {
  phone: "Phone",
  google_meet: "Google Meet",
  whatsapp_video: "WhatsApp video",
};
