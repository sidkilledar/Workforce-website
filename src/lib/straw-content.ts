export type StrawIndustry = {
  slug: "restaurants" | "catering" | "campus";
  name: string;
  /** Opening benefit: the first thing a visitor from a call should read. */
  headline: string;
  description: string;
  /** Short, operational benefit for the homepage industry cards. */
  cardBenefit: string;
  workflows: { title: string; description: string }[];
  /** Customer-reported evidence. Omit where no verified evidence exists. */
  proof?: {
    customer: string;
    headline: string;
    description: string;
    note?: string;
  };
  /** Setup guidance specific to this kind of operation. */
  setupNote: string;
};

export const strawIndustries: StrawIndustry[] = [
  {
    slug: "restaurants",
    name: "Restaurants & cafés",
    headline: "Keep the floor staffed, stocked, and on task.",
    description:
      "Straw helps restaurant and café managers cover call-outs, watch inventory, anticipate busy periods, and follow up on daily tasks, with rules and approvals you control.",
    cardBenefit: "Cover call-outs fast and keep stock and daily tasks on track.",
    workflows: [
      {
        title: "Coverage",
        description:
          "When someone calls out, Straw finds eligible people, messages them, and asks you to approve the replacement.",
      },
      {
        title: "Stock and demand",
        description:
          "Spot what is running low, prepare reorders for approval, and see how expected demand compares with scheduled coverage.",
      },
      {
        title: "Daily tasks",
        description:
          "Follow up on opening, closing, and prep tasks, and see who owns what is still open.",
      },
    ],
    proof: {
      customer: "Mylapore",
      headline: "Mylapore uses Straw",
      description: "Mylapore, a South Indian restaurant chain, uses Straw.",
    },
    setupNote:
      "Setup starts with the schedule, roles, and tasks you run today, whether they live in Straw's tools or your own.",
  },
  {
    slug: "catering",
    name: "Catering & events",
    headline: "Coordinate crews when event plans change.",
    description:
      "Straw helps catering teams crew each event from availability and qualifications, then adjusts staffing when guest counts or details change, with your approval.",
    cardBenefit: "Crew each event and adjust staffing when the plan changes.",
    workflows: [
      {
        title: "Event crews",
        description:
          "Build a crew for each event from availability, roles, and qualifications.",
      },
      {
        title: "Plan changes",
        description:
          "When a guest count shifts, Straw proposes the staffing change for approval, then messages the people affected.",
      },
      {
        title: "Coverage",
        description:
          "See which events are fully covered, which are at risk, and who can fill the gap.",
      },
    ],
    proof: {
      customer: "Olive & Vine",
      headline: "Olive & Vine saves 10–15 operations hours weekly",
      description: "Olive & Vine, a catering team, reports saving 10–15 operations hours every week.",
      note: "Customer-reported and specific to that operation.",
    },
    setupNote:
      "Setup starts with how you crew events today, including how events are planned and the qualifications you require.",
  },
  {
    slug: "campus",
    name: "Campus departments & recreation",
    headline: "Schedule student teams around availability and qualifications.",
    description:
      "Straw helps campus departments build schedules around changing class timetables and required certifications, and carry recurring programs forward term to term.",
    cardBenefit: "Schedule student teams around classes and required qualifications.",
    workflows: [
      {
        title: "Student availability",
        description:
          "Collect and remember changing class and life schedules without chasing spreadsheets.",
      },
      {
        title: "Qualified staffing",
        description:
          "Place only people with the right certifications and training in each role.",
      },
      {
        title: "Recurring programs",
        description:
          "Carry weekly programs and seasonal events forward with their staffing rules intact.",
      },
    ],
    proof: {
      customer: "UC Davis Rec Sports",
      headline: "UC Davis Rec Sports schedules hundreds of employees",
      description:
        "UC Davis Rec Sports uses Straw to schedule hundreds of employees.",
      note: "Customer-reported. This describes scheduling scale, not the number of active software users.",
    },
    setupNote:
      "Setup starts with how student availability and required certifications are tracked today.",
  },
];
