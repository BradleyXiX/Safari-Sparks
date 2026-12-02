import climbingPhoto from "./assets/kids/climbing.png";
import creativePhoto from "./assets/kids/creative.png";
import ropesPhoto from "./assets/kids/ropes.png";
import sciencePhoto from "./assets/kids/science.png";
import animalSetPhoto from "./assets/safari-animal-set.jpg";
import bottlePhoto from "./assets/products/zuri-water-bottle.jpg";
import partyPackPhoto from "./assets/products/safari-party-pack.jpg";
import robotKitPhoto from "./assets/products/build-a-bot-kit.jpg";

export const photos = {
  climb: climbingPhoto,
  ropes: ropesPhoto,
  course: sciencePhoto,
  play: creativePhoto,
};

export const categories = [
  { name: "Adventure", sub: "Climb, bounce & explore", icon: "jump", cls: "adventure" },
  { name: "Create", sub: "Paint, build & make", icon: "brush", cls: "create" },
  { name: "Science", sub: "Mix, test & discover", icon: "flask", cls: "science" },
  { name: "Parties", sub: "Celebrate your way", icon: "balloon", cls: "parties" },
] as const;

type Category = (typeof categories)[number]["name"];

export type Activity = {
  title: string;
  type: Category;
  minAge: number;
  minutes: number;
  price: number;
  image: string;
  secondImage: string;
  description: string;
  highlights: string[];
  saturday: boolean;
};

export const items: Activity[] = [
  {
    title: "Sky-High Climbing", type: "Adventure", minAge: 8, minutes: 60, price: 1200,
    image: photos.climb, secondImage: photos.ropes,
    description: "Reach for the top, cheer on your crew, and learn clever climbing moves with our friendly guides.",
    highlights: ["Warm up with fun balance games", "Choose beginner or bold climbing routes", "Earn your Mountain Mover passport stamp"],
    saturday: true,
  },
  {
    title: "Rope Trail Challenge", type: "Adventure", minAge: 9, minutes: 75, price: 1400,
    image: photos.ropes, secondImage: photos.climb,
    description: "Cross rope bridges, balance on stepping logs and tackle the trail as a team.",
    highlights: ["Practise balancing with a guide", "Cross the rope bridge", "Earn your Rope Ranger stamp"],
    saturday: true,
  },
  {
    title: "Slime Science Lab", type: "Science", minAge: 8, minutes: 50, price: 950,
    image: photos.course, secondImage: photos.play,
    description: "Mix your own colourful slime and see what makes it stretch and bounce.",
    highlights: ["Try different slime recipes", "Test how far each one stretches", "Take your favourite slime home"],
    saturday: true,
  },
  {
    title: "Safari Art Studio", type: "Create", minAge: 8, minutes: 60, price: 1000,
    image: photos.play, secondImage: photos.course,
    description: "Paint a favourite safari animal and make your own colourful habitat.",
    highlights: ["Sketch your animal", "Mix your own paint colours", "Take your artwork home"],
    saturday: false,
  },
  {
    title: "Safari Birthday Party", type: "Parties", minAge: 8, minutes: 120, price: 7500,
    image: photos.play, secondImage: photos.ropes,
    description: "Celebrate with guided games, a safari craft and time for birthday cake.",
    highlights: ["Play team games", "Make a birthday craft", "Celebrate with your guests"],
    saturday: true,
  },
  {
    title: "Wild Inventors Camp", type: "Science", minAge: 11, minutes: 180, price: 6000,
    image: photos.course, secondImage: photos.ropes,
    description: "Join five days of experiments, challenges and outdoor adventures during the school holiday.",
    highlights: ["Build and test a new invention", "Explore outside with your team", "Share what you discovered"],
    saturday: false,
  },
];

export const products = [
  { title: "Mega Slime Lab", type: "Science kit", filter: "Science kits", age: "8+", price: 1850, image: photos.course,
    imageAlt: "Children doing a slime science experiment",
    description: "Make three wild slime textures and discover the science that makes them stretch.",
    contents: ["Everything for 6 experiments", "Easy picture instructions", "Safety goggles included"] },
  { title: "Build-a-Bot Kit", type: "Science kit", filter: "Science kits", age: "10+", price: 2400, image: robotKitPhoto,
    showFullImage: true,
    imageAlt: "An assembled example robot beside kit parts, a motor, an illustrated guide, and three challenge cards",
    description: "Build a moving robot and see how its parts work together.",
    contents: ["Parts and motor to build one wheeled robot", "Illustrated assembly guide", "3 build challenge cards"] },
  { title: "Safari Art Box", type: "Craft kit", filter: "Craft kits", age: "8+", price: 1450, image: photos.play,
    imageAlt: "Children making safari-themed art",
    description: "Paint, draw and make your own safari scene.",
    contents: ["Paints and brushes", "Safari stencils", "Activity cards"] },
  { title: "Zuri Water Bottle", type: "My Stuff", filter: "Gear", age: "All ages", price: 1200, image: bottlePhoto,
    showFullImage: true,
    imageAlt: "A sage green water bottle with an orange flip lid and a zebra face",
    description: "Take Zuri along with a reusable bottle for your next adventure.",
    contents: ["1 reusable Zuri water bottle", "Orange flip-top lid (attached)"] },
  { title: "Safari Animal Set", type: "Toy", filter: "Toys", age: "8+", price: 1100, image: animalSetPhoto,
    imageAlt: "Six safari animal figurines: an elephant, giraffe, zebra, lion, rhinoceros, and buffalo",
    description: "Make up your own safari stories with a set of animal figures.",
    contents: ["6 safari animal figures: elephant, giraffe, zebra, lion, rhino, and buffalo"] },
  { title: "Safari Party Pack", type: "Party pack", filter: "Party packs", age: "8+", price: 1600, image: partyPackPhoto,
    showFullImage: true,
    imageAlt: "Safari animal paper masks with stickers and an illustrated activity card",
    description: "Set up a safari-themed activity table for your next celebration.",
    contents: ["3 paper animal masks: zebra, giraffe, and lion", "1 sheet of safari stickers", "1 illustrated party activity card"] },
];

export type ShopProduct = (typeof products)[number];

export type CartLine = {
  id: string;
  title: string;
  image: string;
  price: number;
  quantity: number;
  detail: string;
  isBooking: boolean;
};

export type Order = {
  code: string;
  lines: CartLine[];
  method: string;
};

export function kes(amount: number) {
  return "KES " + amount.toLocaleString("en-KE");
}

const weekday = new Intl.DateTimeFormat("en-KE", { weekday: "short", day: "numeric", timeZone: "Africa/Nairobi" });
const month = new Intl.DateTimeFormat("en-KE", { month: "long", timeZone: "Africa/Nairobi" });

export function bookingDates(activity: Activity) {
  const now = new Date();
  const dates: { label: string; month: string }[] = [];
  if (activity.title === "Wild Inventors Camp") {
    const year = new Date(Date.UTC(now.getUTCFullYear(), 3, 8, 9)) > now ? now.getUTCFullYear() : now.getUTCFullYear() + 1;
    const starts = new Date(Date.UTC(year, 3, 8, 9));
    return [{ label: weekday.format(starts), month: month.format(starts) }];
  }
  // Build upcoming weekend slots using Nairobi calendar dates.
  const nairobiNow = new Date(now.getTime() + 3 * 60 * 60 * 1000);
  for (let day = 1; dates.length < 4; day++) {
    const date = new Date(Date.UTC(nairobiNow.getUTCFullYear(), nairobiNow.getUTCMonth(), nairobiNow.getUTCDate() + day, 9));
    if (date.getUTCDay() === 0 || (activity.saturday && date.getUTCDay() === 6)) {
      dates.push({ label: weekday.format(date), month: month.format(date) });
    }
  }
  return dates;
}
