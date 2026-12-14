/**
 * About page copy. Edit this file to update the story; no layout changes needed.
 * Keep it factual: no invented dates, numbers, or titles. Named customers: Olive & Vine, UC Davis Rec Sports, Mylapore.
 * To add a team photo, set `photo` to a path under public/ (e.g. "/team/maanit.jpg").
 */
export const aboutContent = {
  title: "We worked these jobs ourselves.",
  intro:
    "Straw started at UC Davis by students who have held campus jobs there, and experienced these problems firsthand.",
  story: [
    {
      heading: "Where it started",
      photo: "aboutCampus" as const,
      body: [
        "Every one of us has worked a campus job at UC Davis. Shifts moved around class schedules. Someone would text at the last minute that they couldn't make it, and a manager would spend the next hour finding a replacement.",
        "Availability lived in one place and the schedule in another. Half the plan was in someone's head. We lived that from the staff side, and we saw how much of a manager's day it ate.",
      ],
    },
    {
      heading: "Why we built it",
      photo: "aboutJobs" as const,
      body: [
        "We kept thinking someone should fix this. We didn't want another dashboard that managers have to remember to open. We wanted something closer to an assistant manager: it knows how your place runs, keeps schedules, stock and tasks moving, and you can reach it by text.",
        "So we built it for the people we used to work with. That became Straw.",
      ],
    },
    {
      heading: "Where it's used",
      body: [
        "Olive & Vine, UC Davis Rec Sports, and Mylapore, a South Indian restaurant chain, use Straw today. UC Davis Rec Sports schedules hundreds of employees with it. We're building it for restaurants, catering and campus teams, because that's the work we know.",
      ],
    },
  ],
  team: [
    { name: "Siddharth Singh Killedar" },
    { name: "Maanit Shah" },
    { name: "Sandeep Reehal" },
    { name: "Nitin Kanchi" },
    { name: "Jason Xie" },
  ] as { name: string; role?: string; photo?: string }[],
  closing: "Want to see how it would work for your team?",
};
