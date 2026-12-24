export type ProductType =
  | "cookies"
  | "cupcakes"
  | "chocolate-bars"
  | "flower-bouquets"
  | "teddy-bears"
  | "coffee"
  | "birthday-cakes";

export type CookieType =
  | "chocolate-chip"
  | "double-chocolate"
  | "butter"
  | "red-velvet";

export type CookieShape = "round" | "heart" | "star" | "bear" | "flower";

export interface CookieToppings {
  chocolateChips: boolean;
  sprinkles: boolean;
  nuts: boolean;
  drizzle: boolean;
  drizzleColor: string;
}

export interface CookieConfig {
  cookieType: CookieType;
  shape: CookieShape;
  bakeLevel: number; // 0 (raw dough) -> 1 (golden baked) -> 1.25 (toasty)
  toppings: CookieToppings;
  cookieCount: number;
}

export interface CupcakeConfig {
  spongeFlavor: "vanilla" | "chocolate" | "strawberry" | "matcha";
  frostingColor: string;
  frostingStyle: "swirl" | "rosette" | "cloud";
  linerColor: string;
  topper: "cherry" | "sprinkles" | "gold-pearl" | "berry";
}

export interface ChocolateBarConfig {
  chocolateType: "milk" | "dark" | "white" | "ruby";
  inclusions: Array<"almonds" | "sea-salt" | "freeze-dried-berry" | "gold-leaf">;
  moldPattern: "classic-squares" | "hearts" | "diamonds";
  wrapperAccent: string;
}

export interface FlowerBouquetConfig {
  flowers: Array<"rose" | "tulip" | "daisy" | "sunflower" | "lavender">;
  palette: "blush" | "meadow" | "sunset" | "ivory";
  wrapColor: string;
  stemCount: number;
}

export interface TeddyBearConfig {
  furColor: string;
  accessory: "ribbon-bow" | "scarf" | "heart-pillow" | "flower-crown";
  accessoryColor: string;
  expression: "happy" | "sleepy" | "blush";
}

export interface CoffeeConfig {
  drinkType: "latte" | "espresso" | "matcha-latte" | "hot-chocolate";
  cupColor: string;
  latteArt: "heart" | "tulip" | "bear" | "foam-swirl";
  steamIntensity: "gentle" | "cozy" | "steamy";
}

export interface BirthdayCakeConfig {
  tierCount: 1 | 2;
  frostingColor: string;
  dripColor: string;
  flavor: "vanilla" | "chocolate" | "berry" | "pistachio";
  candleCount: number;
  hasSprinkles: boolean;
}

export type BoxShape = "square" | "round" | "heart" | "bakery-long";
export type WrappingPattern = "solid" | "polka-dots" | "stripes" | "botanical";

export interface PackagingConfig {
  boxShape: BoxShape;
  boxColor: string;
  wrappingPattern: WrappingPattern;
  ribbonColor: string;
  stickers: string[];
  itemCount: number;
  arrangement: "grid" | "circle" | "heart" | "stacked";
}

export interface GiftCreatePayload {
  product_type: ProductType;
  sender_name: string;
  recipient_name?: string;
  note?: string;
  product_config: Record<string, unknown>;
  packaging_config: PackagingConfig;
}

export interface GiftCreateResponse {
  id: string;
  public_slug: string;
  owner_access_code: string;
  product_type: ProductType;
  sender_name: string;
  recipient_name?: string | null;
  created_at: string;
}

export interface PublicGift {
  public_slug: string;
  product_type: ProductType;
  sender_name: string;
  recipient_name?: string | null;
  note?: string | null;
  product_config: Record<string, unknown>;
  packaging_config: PackagingConfig;
  created_at: string;
}

export interface CatalogItem {
  id: ProductType;
  name: string;
  tagline: string;
  craftTime: string;
  featured?: boolean;
  accentColor: string;
  href: string;
}

export const PRODUCT_CATALOG: CatalogItem[] = [
  {
    id: "cookies",
    name: "Artisan Cookies",
    tagline: "Mix dough, shape, bake in a warm oven, decorate & box.",
    craftTime: "7 interactive steps",
    featured: true,
    accentColor: "#704A35",
    href: "/craft/cookies",
  },
  {
    id: "cupcakes",
    name: "Velvet Cupcakes",
    tagline: "Pick sponge, pipe clay frosting swirls & crown with toppings.",
    craftTime: "4 interactive steps",
    accentColor: "#E8B9B7",
    href: "/craft/cupcakes",
  },
  {
    id: "chocolate-bars",
    name: "Craft Chocolate Bar",
    tagline: "Temper cacao, fold in almonds & berries, snap piece by piece.",
    craftTime: "4 interactive steps",
    accentColor: "#5C3A28",
    href: "/craft/chocolate-bars",
  },
  {
    id: "flower-bouquets",
    name: "Flower Bouquet",
    tagline: "Arrange hand-picked blooms wrapped in cozy kraft & silk.",
    craftTime: "4 interactive steps",
    accentColor: "#204537",
    href: "/craft/flower-bouquets",
  },
  {
    id: "teddy-bears",
    name: "Plush Teddy Bear",
    tagline: "Choose soft clay fur, a cozy accessory & a huggable smile.",
    craftTime: "4 interactive steps",
    accentColor: "#B68964",
    href: "/craft/teddy-bears",
  },
  {
    id: "coffee",
    name: "Warm Cafe Cup",
    tagline: "Pour steamed milk, draw latte art & share a quiet sip.",
    craftTime: "4 interactive steps",
    accentColor: "#8C6245",
    href: "/craft/coffee",
  },
  {
    id: "birthday-cakes",
    name: "Celebration Cake",
    tagline: "Layer tiers, add glaze drips, light candles & cut slices.",
    craftTime: "4 interactive steps",
    accentColor: "#C8A45D",
    href: "/craft/birthday-cakes",
  },
];

export const DEFAULT_PACKAGING: PackagingConfig = {
  boxShape: "square",
  boxColor: "#F5F2E9",
  wrappingPattern: "polka-dots",
  ribbonColor: "#204537",
  stickers: ["heart", "star"],
  itemCount: 4,
  arrangement: "grid",
};

export const DEFAULT_COOKIE_CONFIG: CookieConfig = {
  cookieType: "chocolate-chip",
  shape: "round",
  bakeLevel: 0.95,
  toppings: {
    chocolateChips: true,
    sprinkles: false,
    nuts: false,
    drizzle: false,
    drizzleColor: "#4E3222",
  },
  cookieCount: 4,
};
