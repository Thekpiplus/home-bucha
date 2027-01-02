/* Shared site details for the browser and the pack scripts. */
const HB_SITE = {
  origin: "https://homebuchaphuket.shop",
  name: "Home Bucha",
  phone: "+66883922276",
  phoneDisplay: "088-392-2276",
  email: "homebucha.phuket@gmail.com",
  line: "https://lin.ee/Ny1SDnQ",
  instagram: "https://www.instagram.com/homebucha.phuket/",
  instagramHandle: "@homebucha.phuket",
  maker: "Adam",
  area: "Wichit, Phuket, Thailand",
  market: "Phuket Old Town Sunday Night Market Walking Street",
  hours: "Sunday, typically 16:00–22:00; confirm on the day",
  geo: {
    lat: 7.8858769,
    lng: 98.3905459,
  },
  sameAs: [
    "https://www.instagram.com/homebucha.phuket/",
    "https://lin.ee/Ny1SDnQ",
  ],
};

if (typeof window !== "undefined") window.HB_SITE = HB_SITE;
if (typeof module !== "undefined" && module.exports) module.exports = HB_SITE;
