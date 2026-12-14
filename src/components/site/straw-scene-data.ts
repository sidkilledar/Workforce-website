export type SceneIndustry = "restaurants" | "catering" | "campus";

export type SceneConfig = {
  forecast: { title: string; bars: number[] };
  shifts: { title: string; rows: [string, string, number][]; hot: number };
  stock: { title: string; rows: [string, string][]; hot: number };
  team: { title: string; line: string };
  today: { title: string; items: [string, string] };
  /** One short caption per scene, in order. All names and numbers are samples. */
  captions: [string, string, string, string, string, string];
};

export const sceneScenes = 6;

const common = [
  "Straw coordinates the whole operation.",
  "It brings schedules, stock, and tasks into one place.",
] as const;

export const sceneConfigs: Record<SceneIndustry, SceneConfig> = {
  restaurants: {
    forecast: { title: "Demand forecast", bars: [22, 34, 46, 60, 78, 100] },
    shifts: {
      title: "Weekly shifts",
      rows: [
        ["Mon", "8:00–4:00", 48],
        ["Tue", "12:00–8:00", 84],
        ["Wed", "7:00–3:00", 40],
      ],
      hot: 1,
    },
    stock: {
      title: "Stock",
      rows: [
        ["Whole milk", "24"],
        ["Oat milk", "12"],
        ["Cold brew", "18"],
      ],
      hot: 2,
    },
    team: { title: "Team update", line: "Opening team confirmed" },
    today: { title: "Today", items: ["Prep cold bar", "Check deliveries"] },
    captions: [
      common[0],
      common[1],
      "A busy day is coming, so Straw lines up cover and prepares a reorder.",
      "It tells the team, assigns the tasks, and keeps your records current.",
      "You approve what needs your approval.",
      "Approved and recorded. Nothing happens without your rules.",
    ],
  },
  catering: {
    forecast: { title: "Guest forecast", bars: [20, 30, 44, 58, 80, 100] },
    shifts: {
      title: "Event crews",
      rows: [
        ["Fri", "Gala · 8", 44],
        ["Sat", "Wedding · 14", 86],
        ["Sun", "Brunch · 6", 34],
      ],
      hot: 1,
    },
    stock: {
      title: "Event supplies",
      rows: [
        ["Glassware", "180"],
        ["Chafers", "12"],
        ["Linen napkins", "120"],
      ],
      hot: 2,
    },
    team: { title: "Team update", line: "Saturday crew confirmed" },
    today: { title: "Today", items: ["Confirm rentals", "Load the van"] },
    captions: [
      common[0],
      "It brings crews, supplies, and prep into one place.",
      "The guest count rises, so Straw adds crew and prepares a rental.",
      "It messages the people affected and keeps your records current.",
      "You approve what needs your approval.",
      "Approved and recorded. Nothing happens without your rules.",
    ],
  },
  campus: {
    forecast: { title: "Attendance forecast", bars: [24, 32, 40, 62, 82, 100] },
    shifts: {
      title: "Student shifts",
      rows: [
        ["Mon", "6:00–10:00", 46],
        ["Sat", "7:00–1:00", 86],
        ["Sun", "9:00–3:00", 38],
      ],
      hot: 1,
    },
    stock: {
      title: "Supplies",
      rows: [
        ["Kickboards", "24"],
        ["Lane ropes", "8"],
        ["Pool towels", "40"],
      ],
      hot: 2,
    },
    team: { title: "Team update", line: "Lifeguards confirmed" },
    today: { title: "Today", items: ["Open equipment room", "Check lane ropes"] },
    captions: [
      common[0],
      "It brings availability, qualifications, and tasks into one place.",
      "A swim meet is coming, so Straw adds qualified staff and prepares a restock.",
      "It messages the students affected and keeps your records current.",
      "You approve what needs your approval.",
      "Approved and recorded. Nothing happens without your rules.",
    ],
  },
};

/** How long each scene stays up, in ms. The cover and the end hold longest. */
export const sceneDurations = [1000, 2200, 2800, 2600, 2000, 3200];
