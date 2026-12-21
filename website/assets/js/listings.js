/*
 * Executive Stay Co — listings.
 *
 * Every stay on the site comes from this list. To add a real listing, copy one
 * block, give it a new "id" (letters, numbers and dashes), and point "photos"
 * at your own pictures in assets/img/listings/. The first photo is the cover.
 *
 * "sample: true" shows a small "Sample listing" tag and a note on the listing
 * page. Set it to false (or delete the two sample listings) once your real
 * homes are up.
 *
 * Amenity names you can use:
 *   wifi, ac, tv, kitchen, kitchenette, coffee, microwave, dishwasher, washer,
 *   dryer, parking, workspace, balcony, patio, smartlock, noise, security, shops
 */
window.LISTINGS = [
  {
    id: "modern-studio-stay",
    sample: true,
    title: "Modern Studio Stay",
    tagline: "Bright studio with a private balcony and two queen beds",
    city: "Fort Lauderdale, FL",
    type: "Apartment",
    place: "Entire place",
    price: 250,
    guests: 4,
    bedrooms: 1,
    beds: 2,
    baths: 1,
    minNights: 1,
    maxNights: 30,
    photos: [
      { src: "assets/img/listings/studio-1.webp", thumb: "assets/img/listings/studio-1-sm.webp", alt: "Two queen beds under a lit wood-slat wall, with balcony doors and a desk" },
      { src: "assets/img/listings/studio-2.webp", thumb: "assets/img/listings/studio-2-sm.webp", alt: "Studio with two beds, kitchenette and track lighting" },
      { src: "assets/img/listings/studio-3.webp", thumb: "assets/img/listings/studio-3-sm.webp", alt: "View across the beds to the balcony and wall-mounted TV" },
      { src: "assets/img/listings/studio-4.webp", thumb: "assets/img/listings/studio-4-sm.webp", alt: "Two queen beds with brass reading lights and wood nightstands" },
      { src: "assets/img/listings/studio-5.webp", thumb: "assets/img/listings/studio-5-sm.webp", alt: "Sofa with textured cushions in front of the sleeping area" },
      { src: "assets/img/listings/studio-6.webp", thumb: "assets/img/listings/studio-6-sm.webp", alt: "Bathroom with round lit mirror, floating vanity and walk-in shower" }
    ],
    description: [
      "A light-filled studio made for easy, comfortable stays. Two plush queen beds sit beneath a warm wood-slat feature wall, and floor-to-ceiling windows open onto a private balcony.",
      "It is set up for work trips and weekend getaways alike: fast Wi-Fi, a desk, a kitchenette for quick meals, and a spa-style bathroom with a lit mirror. Self check-in with a smart lock means you arrive on your own schedule."
    ],
    highlights: [
      { icon: "smartlock", title: "Self check-in", text: "Let yourself in with the smart lock." },
      { icon: "balcony", title: "Private balcony", text: "Morning coffee with a city view." },
      { icon: "workspace", title: "Dedicated workspace", text: "A desk and fast Wi-Fi for remote work." }
    ],
    amenities: ["wifi", "ac", "tv", "kitchenette", "coffee", "microwave", "dishwasher", "workspace", "balcony", "parking", "smartlock", "noise", "shops"],
    rules: { checkIn: "4:00 PM", checkOut: "11:00 AM", smoking: false, pets: true, parties: false, children: true }
  },
  {
    id: "modern-2-bedroom-home-stay",
    sample: true,
    title: "Modern 2 Bedroom Home Stay",
    tagline: "Open-plan home with an island kitchen and private patio",
    city: "Port St. Lucie, FL",
    type: "House",
    place: "Entire place",
    price: 299,
    guests: 4,
    bedrooms: 2,
    beds: 2,
    baths: 2,
    minNights: 3,
    maxNights: 30,
    photos: [
      { src: "assets/img/listings/house-1.webp", thumb: "assets/img/listings/house-1-sm.webp", alt: "Open living room with sofa, swivel chairs and sliding doors to the patio" },
      { src: "assets/img/listings/house-2.webp", thumb: "assets/img/listings/house-2-sm.webp", alt: "Dining table and lounge beside a wood-slat staircase" },
      { src: "assets/img/listings/house-3.webp", thumb: "assets/img/listings/house-3-sm.webp", alt: "Kitchen island with four wooden stools and stainless refrigerator" },
      { src: "assets/img/listings/house-4.webp", thumb: "assets/img/listings/house-4-sm.webp", alt: "Bright kitchen with gas range, pendant lights and garden window" },
      { src: "assets/img/listings/house-5.webp", thumb: "assets/img/listings/house-5-sm.webp", alt: "Main bedroom with sliding doors to a balcony" },
      { src: "assets/img/listings/house-6.webp", thumb: "assets/img/listings/house-6-sm.webp", alt: "Second bedroom with corner windows and orange throw" },
      { src: "assets/img/listings/house-7.webp", thumb: "assets/img/listings/house-7-sm.webp", alt: "Powder room with patterned tile and vessel sink" }
    ],
    description: [
      "A stylish two-bedroom, two-bath home with an open living space, light oak floors, and sliding doors out to a private, fenced patio.",
      "Cook in the fully equipped kitchen with island seating, unwind in the airy living room, and sleep well in two calm, well-appointed bedrooms. In-unit laundry and free parking make longer stays effortless."
    ],
    highlights: [
      { icon: "kitchen", title: "Island kitchen", text: "Fully equipped, with seating for four." },
      { icon: "patio", title: "Private patio", text: "Fenced outdoor dining off the living room." },
      { icon: "washer", title: "In-unit laundry", text: "Washer and dryer for longer stays." }
    ],
    amenities: ["wifi", "ac", "tv", "kitchen", "coffee", "microwave", "dishwasher", "washer", "dryer", "patio", "parking", "smartlock", "noise"],
    rules: { checkIn: "4:00 PM", checkOut: "11:00 AM", smoking: false, pets: false, parties: false, children: true }
  }
];
