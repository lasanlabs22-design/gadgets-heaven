// Single source of truth for products and prices.

export type Photo = { src: string; alt: string };
export type Combo = {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  price: number; // rupees
  highlights: string[];
  box: string[];
  photos: Photo[];
  /** Set only when the buyer has to choose something, such as a phone model. */
  option?: { label: string; values: string[] };
  /** Drafts are hidden and cannot be ordered. */
  draft?: true;
};

const all: Combo[] = [
  {
    slug: "ultra-4-pro",
    name: "Ultra 4 Pro",
    tagline: "One smartwatch, seven straps",
    description: "A stylish smartwatch with a 7-in-1 strap collection, so you can choose a different look for every occasion.",
    price: 1299,
    highlights: ["7 interchangeable straps", "Multiple strap styles and colours", "Works with Android and iOS through its app", "Charging cable included"],
    box: ["1 Ultra 4 Pro smartwatch", "7 interchangeable straps", "1 charging cable", "1 user manual"],
    photos: [
      { src: "/images/products/ultra-4-pro-light.webp", alt: "Ultra 4 Pro with its orange box, seven straps and charging cable" },
      { src: "/images/products/ultra-4-pro-steel.webp", alt: "Ultra 4 Pro on its steel strap, worn with a cream silk shirt at a wedding" },
      { src: "/images/products/ultra-4-pro-lineup.webp", alt: "The watch beside all seven straps: two plain, three ribbed, one pink and one steel" },
      { src: "/images/products/ultra-4-pro-swap.webp", alt: "Hands sliding the pink strap onto the Ultra 4 Pro, with the orange and navy straps beside it" },
      { src: "/images/products/ultra-4-pro-dark.webp", alt: "Ultra 4 Pro on a stone block in front of its open box" },
    ],
  },
  {
    slug: "t10-ultra",
    name: "T10 Ultra",
    tagline: "A 2.09″ display on a bright orange strap",
    description: "A big 2.09″ infinite display in a premium metallic design, with a comfortable orange strap that gets noticed.",
    price: 599,
    highlights: ["2.09″ infinite display", "Multiple watch faces", "Smart notifications", "Wireless magnetic charging"],
    box: ["1 T10 Ultra smartwatch", "1 orange strap", "1 magnetic charging cable", "1 user manual"],
    photos: [
      { src: "/images/products/t10-ultra-side.webp", alt: "T10 Ultra in its open box with the orange strap and magnetic charger" },
      { src: "/images/products/t10-ultra-closeup.webp", alt: "T10 Ultra standing on its orange strap with a colourful watch face" },
      { src: "/images/products/t10-ultra-box.webp", alt: "T10 Ultra box standing behind the open tray" },
      { src: "/images/products/t10-ultra-bedside.webp", alt: "T10 Ultra on its magnetic charger on a bedside table" },
    ],
  },

  // Waiting for the client's real products and prices. Remove `draft` to publish.
  {
    slug: "charge-and-listen", draft: true, name: "Charge & Listen", tagline: "Music and battery for long trips",
    description: "Earbuds and a magnetic power bank.", price: 1999, highlights: [],
    box: ["1 pair of earbuds", "1 magnetic power bank"],
    photos: [{ src: "/images/combos/charge-and-listen.webp", alt: "White magnetic power bank beside earbuds in a black case" }],
    option: { label: "Colour", values: ["Black", "White"] },
  },
  {
    slug: "travel-charge-kit", draft: true, name: "Travel Charge Kit", tagline: "Every charge sorted",
    description: "A power bank, a wall charger and a cable.", price: 1299, highlights: [],
    box: ["1 power bank", "1 USB-C wall charger", "1 USB-C cable"],
    photos: [{ src: "/images/combos/travel-charge-kit.webp", alt: "Black power bank, white wall charger and coiled cable" }],
  },
  {
    slug: "phone-armour-kit", draft: true, name: "Phone Armour Kit", tagline: "Case, screen and camera covered",
    description: "A clear case, screen glass and lens protectors.", price: 699, highlights: [],
    box: ["1 clear case", "1 screen glass", "1 set of lens protectors"],
    photos: [{ src: "/images/combos/phone-armour-kit.webp", alt: "Clear phone case, screen glass and three lens rings" }],
    option: { label: "Phone model", values: ["iPhone 17", "iPhone 16", "iPhone 15"] },
  },
];

export const combos = all.filter((c) => !c.draft);
export const getCombo = (slug: string) => combos.find((c) => c.slug === slug);
/** An item without choices is stored with an empty option. */
export const validOption = (c: Combo, option: string) => (c.option ? c.option.values.includes(option) : option === "");
export const rupees = (n: number) => "₹" + n.toLocaleString("en-IN");
export const MAX_QTY = 5;
