import { describe, expect, it } from "vitest";
import { pageKeys, parsePage } from "../../src/modules/pages/pages.service.js";

// Self-contained fixtures: sador has no frontend page data to import, so each
// test builds its own minimal valid document for the schema it exercises.

const terms = [
  { title: "Bookings", body: ["A deposit confirms the tour."] },
  { title: "Cancellation", body: ["Fees apply before departure."] },
];

const aboutEthiopia = {
  intro: ["Ethiopia is a land of origins."],
  facts: [{ value: "80+", label: "ethnic groups" }],
  sections: [
    {
      id: "land",
      title: "A land of extremes",
      image: "simien-escarpment",
      body: ["Highlands and lowlands sit side by side."],
    },
  ],
  climate: {
    intro: "Two main seasons shape travel.",
    zones: [{ name: "Dega", range: "2,600 - 3,200 m", body: "Cool highlands." }],
    best: "October to March is the most popular time to travel.",
  },
};

const familyTrip = {
  intro: ["A family meeting trip is more than a holiday."],
  expect: "Each trip begins with a consultation.",
  why: [{ title: "15+ years of experience", body: "Sisay has helped families reunite." }],
  included: [{ title: "Reunion coordination", items: ["Safe, respectful meetings"] }],
};

const about = {
  intro: ["Sador is an Ethiopian-owned tour operator."],
  belief: "Travel is about connecting.",
  story: ["The story began with a personal passion."],
  storyQuote: "Our journey has always been about people.",
  founder: {
    name: "Sisay Tilahun",
    role: "Founder & Managing Director",
    image: "team-sisay-tilahun",
    bio: ["Born and raised in Addis Ababa."],
    philosophy: "Every traveller deserves personal attention.",
    closing: "Introducing visitors to Ethiopia is a privilege.",
  },
  partnersIntro: "Strong international relationships help us.",
  partners: [
    {
      name: "Gabriela Marassa",
      role: "International Travel Partner",
      region: "Argentina & Latin America",
      image: "team-gabriela-marassa",
      company: { name: "Andante Travel Experiences", href: "https://www.andantetravelexperiences.com" },
      body: ["Gabriela owns Andante Travel Experiences."],
    },
    {
      name: "Sally Mouw",
      role: "North America Partner",
      region: "USA",
      image: "team-sally-mouw",
      company: null,
      body: ["Sally works closely with Sador."],
    },
  ],
  teamIntro: "Behind every journey is a dedicated team.",
  team: [{ title: "Tour operations & management", body: "Itinerary development." }],
  services: [{ title: "Customised tours", body: "Journeys designed around your interests." }],
  heritage: ["Not every journey begins with a sightseeing destination."],
  why: [{ title: "Authentic local knowledge", body: "We are based in Ethiopia." }],
  mission: "To create meaningful, personalised travel experiences.",
  vision: "To become a trusted Ethiopian travel company.",
  values: [{ title: "Authenticity", body: "Sharing genuine Ethiopian experiences." }],
  africa: {
    body: "We are developing a wider range of African travel experiences.",
    destinations: ["Tanzania", "Kenya"],
  },
  closing: ["Whatever brings you to Ethiopia, our commitment is the same."],
};

describe("page keys", () => {
  it("exposes every editable page key", () => {
    expect([...pageKeys]).toEqual(["terms", "about", "aboutEthiopia", "familyTrip"]);
  });
});

describe("terms", () => {
  it("accepts a valid list of terms", () => {
    expect(parsePage("terms", terms)).toEqual(terms);
  });

  it("rejects empty text and an empty list", () => {
    expect(() => parsePage("terms", [{ title: " ", body: ["ok"] }])).toThrow();
    expect(() => parsePage("terms", [{ title: "Bookings", body: ["  "] }])).toThrow();
    expect(() => parsePage("terms", [])).toThrow();
  });
});

describe("aboutEthiopia", () => {
  it("accepts a valid document", () => {
    expect(parsePage("aboutEthiopia", aboutEthiopia)).toEqual(aboutEthiopia);
  });

  it("rejects duplicate or malformed section ids", () => {
    const section = aboutEthiopia.sections[0];
    expect(() => parsePage("aboutEthiopia", { ...aboutEthiopia, sections: [section, section] })).toThrow();
    expect(() =>
      parsePage("aboutEthiopia", { ...aboutEthiopia, sections: [{ ...section, id: "Bad Id" }] }),
    ).toThrow();
  });

  it("rejects empty text", () => {
    expect(() => parsePage("aboutEthiopia", { ...aboutEthiopia, intro: [" "] })).toThrow();
  });
});

describe("familyTrip", () => {
  it("accepts a valid document", () => {
    expect(parsePage("familyTrip", familyTrip)).toEqual(familyTrip);
  });

  it("rejects empty text and empty item lists", () => {
    expect(() => parsePage("familyTrip", { ...familyTrip, expect: " " })).toThrow();
    expect(() =>
      parsePage("familyTrip", { ...familyTrip, included: [{ title: "Logistics", items: [] }] }),
    ).toThrow();
  });
});

describe("about", () => {
  it("accepts a valid document", () => {
    expect(parsePage("about", about)).toEqual(about);
  });

  it("rejects a bad partner URL", () => {
    expect(() =>
      parsePage("about", {
        ...about,
        partners: [{ ...about.partners[0], company: { name: "Bad", href: "not-a-url" } }],
      }),
    ).toThrow();
  });

  it("rejects empty text", () => {
    expect(() => parsePage("about", { ...about, mission: " " })).toThrow();
  });
});
