export type Property = {
  id: number;
  slug: string;
  name: string;
  address: string;
  city: string;
  state: string;
  zip: string;
  price: number;
  period: "month" | "sale";
  listingType: "rent" | "buy";
  category: "student" | "general";
  type: string;
  beds: number;
  baths: number;
  sqft: number;
  available: string;
  unitsAvailable: number;
  furnished: boolean;
  pets: boolean;
  amenities: string[];
  description: string;
  image: string;
  tag?: string;
};

export const properties: Property[] = [
  {
    id: 1, slug: "the-elm-residences", name: "The Elm Residences",
    address: "1240 Roswell Road", city: "Marietta", state: "GA", zip: "30062",
    price: 1450, period: "month", listingType: "rent", category: "student",
    type: "Apartment", beds: 2, baths: 2, sqft: 1040, available: "Available now",
    unitsAvailable: 4, furnished: true, pets: false,
    amenities: ["Fitness center", "Study lounge", "High-speed Wi-Fi", "Pool", "In-unit laundry"],
    description: "Thoughtfully designed apartment living with comfortable shared spaces, convenient amenities and easy access to campus, dining and everyday essentials.",
    image: "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=1200&q=85",
    tag: "Student favourite"
  },
  {
    id: 2, slug: "parkline-at-midtown", name: "Parkline at Midtown",
    address: "825 Peachtree Street NE", city: "Atlanta", state: "GA", zip: "30308",
    price: 1895, period: "month", listingType: "rent", category: "general",
    type: "Apartment", beds: 1, baths: 1, sqft: 780, available: "Available Jan 2027",
    unitsAvailable: 3, furnished: false, pets: true,
    amenities: ["Rooftop terrace", "Fitness center", "Parking", "Pet friendly", "Concierge"],
    description: "A bright, modern residence in the heart of Midtown, close to restaurants, transit and the city's cultural destinations.",
    image: "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=1200&q=85",
    tag: "City living"
  },
  {
    id: 3, slug: "oak-haven-townhomes", name: "Oak Haven Townhomes",
    address: "415 Oak Street", city: "Austin", state: "TX", zip: "78701",
    price: 425000, period: "sale", listingType: "buy", category: "general",
    type: "Townhouse", beds: 3, baths: 2, sqft: 1680, available: "For sale",
    unitsAvailable: 1, furnished: false, pets: true,
    amenities: ["Private patio", "Garage", "Smart home", "Storage"],
    description: "An inviting townhome with generous living space, a private outdoor area and a practical layout suited to modern family life.",
    image: "https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?w=1200&q=85",
    tag: "New listing"
  },
  {
    id: 4, slug: "the-foundry-student-living", name: "The Foundry Student Living",
    address: "90 College Avenue", city: "Athens", state: "GA", zip: "30601",
    price: 925, period: "month", listingType: "rent", category: "student",
    type: "Shared apartment", beds: 4, baths: 4, sqft: 1450, available: "Available now",
    unitsAvailable: 6, furnished: true, pets: false,
    amenities: ["Private bedrooms", "Study rooms", "Shuttle service", "Wi-Fi", "Laundry"],
    description: "Student-focused living with private bedroom options, shared social spaces and convenient access to classes and local amenities.",
    image: "https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=1200&q=85",
    tag: "Private rooms"
  },
  {
    id: 5, slug: "willow-creek-homes", name: "Willow Creek Homes",
    address: "2700 Willow Creek Drive", city: "Charlotte", state: "NC", zip: "28202",
    price: 319000, period: "sale", listingType: "buy", category: "general",
    type: "Single-family home", beds: 4, baths: 3, sqft: 2120, available: "For sale",
    unitsAvailable: 1, furnished: false, pets: true,
    amenities: ["Backyard", "Two-car garage", "Updated kitchen", "Central air"],
    description: "A welcoming home with flexible living areas, a spacious backyard and room to grow in an established neighbourhood.",
    image: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1200&q=85",
    tag: "Great space"
  },
  {
    id: 6, slug: "harbor-point-studios", name: "Harbor Point Studios",
    address: "18 Harbor Way", city: "Boston", state: "MA", zip: "02110",
    price: 1675, period: "month", listingType: "rent", category: "student",
    type: "Studio", beds: 0, baths: 1, sqft: 510, available: "Available Feb 2027",
    unitsAvailable: 2, furnished: true, pets: false,
    amenities: ["Furnished", "Co-working lounge", "Bike storage", "Secure entry"],
    description: "Efficient studio homes designed for independent living, with furnished options and shared work-friendly amenities.",
    image: "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=1200&q=85"
  }
];

export const locations = [
  "Marietta, GA", "Atlanta, GA", "Athens, GA", "Austin, TX",
  "Charlotte, NC", "Boston, MA", "New York, NY", "Los Angeles, CA",
  "Chicago, IL", "Seattle, WA", "Orlando, FL", "Dallas, TX"
];
