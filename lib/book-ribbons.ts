// Colours of the paper ribbons that drift down when a project chapter opens (components/book/ribbons.ts).
// One palette per project page id, matched to the project's world. Edit here; nothing else needs to change.

export const RIBBON_COLORS: Record<string, string[]> = {
  // China: lacquer red and warm gold
  nio: ["#C4262E", "#E3A92B", "#9E2A2B", "#F2C65A"],
  // Los Angeles: Hollywood lights, warm yellow, gold and a little orange
  "end-of-an-era": ["#F2C14E", "#E5A23A", "#F7DC8F", "#E07B3C"],
  // San Diego: the Pacific, ocean blue, turquoise and light blue
  posse: ["#2F7FB5", "#3DB5C2", "#9BD2E6", "#5C9FD3"],
  // road trip: blue, highway yellow, a little orange
  trip: ["#3E6FB0", "#F2C230", "#E8873A", "#86AEDC"],
  // fresh greens, warm orange and cream
  vegan: ["#6BA368", "#E8893A", "#F1E6CC", "#9CC48A"],
  // blush, champagne and gold
  loreal: ["#E9B3B4", "#E8D2AE", "#C9A55C", "#F4DAD3"],
  // burgundy, amber and gold
  tequila: ["#7A1F35", "#D08A2E", "#C9A04A", "#A33B4E"],
  // coral, cream and muted editorial tones
  "magazine-website": ["#E57B64", "#F2E8D8", "#8E9AA6", "#C9A98A"],
  // ocean blue, turquoise and sea green
  "ocean-dive": ["#2470A8", "#3CB6C0", "#6FBFA0", "#9FD6E6"],
  // red, jade and gold
  mahjong: ["#B8282E", "#3E8E6E", "#D9A743", "#6FB394"],
};
