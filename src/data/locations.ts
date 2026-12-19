export const buddDairy = {
  name: "Budd Dairy Food Hall",
  address: "1086 N. 4th St.",
  cityStateZip: "Columbus, OH 43201",
  mapQuery: "Budd Dairy Food Hall, 1086 N 4th St, Columbus, OH 43201",
};

export const contact = {
  email: "hello@eatzakigrill.com",
  instagram: "https://www.instagram.com/zakigrill/",
  facebook: "https://www.facebook.com/ZakiGrill/",
  streetFoodFinder: "https://streetfoodfinder.com/ZakiGrill",
  tiktok: "https://www.tiktok.com/search?q=zaki%20grill%20columbus&t=1792884974454",
};

export const mapsUrl = (query: string) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;

export const worthingtonOrderingUrl = "https://order.toasttab.com/online/zakis-grill";
export const buddDairyOrderingUrl = "https://order.toasttab.com/online/budd-dairy-food-hall-zaki-grill";

export const locationOrderingUrl = (locationId: string) =>
  locationId === "worthington" ? worthingtonOrderingUrl : locationId === "budd-dairy" ? buddDairyOrderingUrl : null;

export const buddDairyHours = [
  ["Monday", "Closed"], ["Tuesday", "4–9 p.m."], ["Wednesday", "4–9 p.m."],
  ["Thursday", "11 a.m.–9 p.m."], ["Friday", "11 a.m.–11 p.m."],
  ["Saturday", "11 a.m.–11 p.m."], ["Sunday", "11 a.m.–9 p.m."],
] as const;
export const locations = [
  { id: "budd-dairy", name: "Zaki at Budd Dairy Food Hall", address: "1086 N. 4th St.", cityStateZip: "Columbus, OH 43201" },
  { id: "worthington", name: "Zaki Worthington", address: "2245 W. Dublin-Granville Rd.", cityStateZip: "Columbus, OH 43085" },
] as const;

export const worthingtonHours = [
  ["Monday", "11 a.m.–9 p.m."], ["Tuesday", "11 a.m.–9 p.m."],
  ["Wednesday", "11 a.m.–9 p.m."], ["Thursday", "11 a.m.–9 p.m."],
  ["Friday", "11 a.m.–11 p.m."], ["Saturday", "11 a.m.–11 p.m."],
  ["Sunday", "11 a.m.–9 p.m."],
] as const;
