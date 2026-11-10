export type ZodiacSign = {
  name: string;
  glyph: string;
  dates: string;
  element: "Fire" | "Earth" | "Air" | "Water";
  ruler: string;
  keyword: string;
  note: string;
};

const VS = "\uFE0E";

export const ZODIAC: ZodiacSign[] = [
  { name: "Aries", glyph: `♈${VS}`, dates: "Mar 21 – Apr 19", element: "Fire", ruler: "Mars", keyword: "Initiative", note: "Starts things boldly; readings often focus on pacing and timing new ventures." },
  { name: "Taurus", glyph: `♉${VS}`, dates: "Apr 20 – May 20", element: "Earth", ruler: "Venus", keyword: "Stability", note: "Builds slowly and well; questions tend to circle money, comfort, and commitment." },
  { name: "Gemini", glyph: `♊${VS}`, dates: "May 21 – Jun 20", element: "Air", ruler: "Mercury", keyword: "Curiosity", note: "Many paths at once; a chart reading helps pick which thread to follow." },
  { name: "Cancer", glyph: `♋${VS}`, dates: "Jun 21 – Jul 22", element: "Water", ruler: "Moon", keyword: "Care", note: "Home and family run deep; timing around moves and relationships matters." },
  { name: "Leo", glyph: `♌${VS}`, dates: "Jul 23 – Aug 22", element: "Fire", ruler: "Sun", keyword: "Expression", note: "Wants to be seen for real work; career readings land well here." },
  { name: "Virgo", glyph: `♍${VS}`, dates: "Aug 23 – Sep 22", element: "Earth", ruler: "Mercury", keyword: "Craft", note: "Detail-minded and practical; loves a clear, actionable plan." },
  { name: "Libra", glyph: `♎${VS}`, dates: "Sep 23 – Oct 22", element: "Air", ruler: "Venus", keyword: "Balance", note: "Partnership-focused; compatibility sessions are a natural fit." },
  { name: "Scorpio", glyph: `♏${VS}`, dates: "Oct 23 – Nov 21", element: "Water", ruler: "Mars · Pluto", keyword: "Depth", note: "Seeks the truth beneath the surface; welcomes honest, direct readings." },
  { name: "Sagittarius", glyph: `♐${VS}`, dates: "Nov 22 – Dec 21", element: "Fire", ruler: "Jupiter", keyword: "Meaning", note: "Big-picture seeker; often asks about travel, study, and purpose." },
  { name: "Capricorn", glyph: `♑${VS}`, dates: "Dec 22 – Jan 19", element: "Earth", ruler: "Saturn", keyword: "Ambition", note: "Long-game planner; career timing and Saturn cycles are key themes." },
  { name: "Aquarius", glyph: `♒${VS}`, dates: "Jan 20 – Feb 18", element: "Air", ruler: "Saturn · Uranus", keyword: "Vision", note: "Independent thinker; readings help ground ideas into steps." },
  { name: "Pisces", glyph: `♓${VS}`, dates: "Feb 19 – Mar 20", element: "Water", ruler: "Jupiter · Neptune", keyword: "Intuition", note: "Sensitive and imaginative; benefits from clear boundaries and timing." },
];

export const ELEMENT_COLOR: Record<ZodiacSign["element"], string> = {
  Fire: "#e2a07a",
  Earth: "#b9c08a",
  Air: "#9ec3e0",
  Water: "#8fb0d8",
};
