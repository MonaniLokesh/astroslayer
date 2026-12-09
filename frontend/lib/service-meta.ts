import {
  Briefcase,
  Gem,
  Heart,
  Orbit,
  Sparkles,
  Video,
  type LucideIcon,
} from "lucide-react";

export const SERVICE_ICON: Record<string, LucideIcon> = {
  "birth-chart": Orbit,
  career: Briefcase,
  compatibility: Heart,
  "karmic-birth-chart": Orbit,
  "spiritual-guidance": Sparkles,
  "gemstone-consultation": Gem,
  "video-consultation": Video,
  "tarot-reading": Sparkles,
  "mantra-healing": Sparkles,
};

export const MODE_LABEL: Record<string, string> = {
  phone: "Phone",
  google_meet: "Google Meet",
};
