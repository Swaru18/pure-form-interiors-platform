// Launch content. It seeds the database (scripts/build-seed.mjs) and is what the
// public pages show until a Supabase project is connected.

export type ServiceContent = {
  slug: string; title: string; category: "residential" | "commercial";
  summary: string; body: string; inclusions: string[]; image_url: string;
};

const img = (name: string) => `/images/${name}.jpg`;

export const services: ServiceContent[] = [
  {
    slug: "residential-interiors", title: "Residential interiors", category: "residential", image_url: img("service-residential"),
    summary: "Whole-home design for apartments, villas and bungalows.",
    body: "A home is planned from its routines. We look at who wakes first, where shoes land, how the kitchen is used on a Tuesday and on Diwali. Layout, storage, lighting and finishes follow from those answers, drawn as one scheme so rooms relate to each other.",
    inclusions: ["Measured survey and brief", "Furniture layout for every room", "3D views of key spaces", "Material and lighting schedule", "Joinery and civil drawings", "Site coordination to handover"],
  },
  {
    slug: "commercial-interiors", title: "Commercial interiors", category: "commercial", image_url: img("service-commercial"),
    summary: "Offices, shops, restaurants and hospitality spaces.",
    body: "A commercial interior has to work for the people running it as well as the people visiting. We plan circulation, services and back-of-house first, then give the front of house a character customers will recognise.",
    inclusions: ["Operational brief", "Test fits and space plan", "Services coordination", "Brand and material direction", "Tender-ready drawings", "Phased execution around trading hours"],
  },
  {
    slug: "modular-interiors", title: "Modular interiors", category: "residential", image_url: img("service-modular"),
    summary: "Kitchens, wardrobes and storage, drawn to the millimetre.",
    body: "Factory-made modules give consistent finishes and short site time. We plan them around what you actually store and cook with, and detail the joints where they meet walls, floors and appliances.",
    inclusions: ["Storage audit", "Kitchen and wardrobe layouts", "Shutter, carcass and hardware selection", "Appliance coordination", "Factory drawings", "Installation and alignment checks"],
  },
  {
    slug: "renovation", title: "Renovation", category: "residential", image_url: img("service-renovation"),
    summary: "New life for homes and workplaces that already have a history.",
    body: "Renovation starts with deciding what stays. We survey structure, plumbing and wiring, agree what is worth keeping, and sequence the work so you know which rooms are out of use and for how long.",
    inclusions: ["Condition survey", "Keep, repair or replace plan", "Civil and services drawings", "Society permission documents", "Work sequence by room", "Snag list and handover"],
  },
  {
    slug: "space-planning", title: "Space planning", category: "commercial", image_url: img("service-planning"),
    summary: "Layouts that settle the big decisions before money is spent.",
    body: "A focused engagement for anyone taking possession, signing a lease or weighing a wall removal. You receive alternative layouts with their trade-offs explained, ready to take into a full design or to your own contractor.",
    inclusions: ["Measured plan", "Two or three layout options", "Furniture and circulation study", "Electrical point layout", "Area statement", "Recommendation meeting"],
  },
];

export type ProjectContent = {
  slug: string; title: string; kind: "completed" | "inspiration"; category: "residential" | "commercial" | "renovation";
  property_type: string; style: string; city: string | null; area_sqft: number | null;
  summary: string; body: string; cover_url: string; is_featured: boolean; images: { url: string; alt: string }[];
};

const concept = (p: Omit<ProjectContent, "kind" | "city" | "area_sqft">): ProjectContent => ({ ...p, kind: "inspiration", city: null, area_sqft: null });

export const portfolio: ProjectContent[] = [
  concept({
    slug: "timber-pavilion", title: "Timber pavilion", category: "residential", property_type: "Villa", style: "Warm modern", is_featured: true,
    summary: "One open volume, held together by a timber wall.",
    body: "Living, dining and kitchen share a single room. A continuous timber surface gives the eye something to follow, so the space reads as one place rather than three. Sliding glazing turns the garden edge into part of the plan.",
    cover_url: img("pavilion-living"),
    images: [
      { url: img("pavilion-living"), alt: "Open living room with a pale sofa, concrete column and timber wall" },
      { url: img("pavilion-kitchen"), alt: "White stone kitchen island with four timber stools" },
      { url: img("pavilion-exterior"), alt: "Timber-clad house with a deep overhanging roof" },
    ],
  }),
  concept({
    slug: "ember-dining-hall", title: "Ember dining hall", category: "commercial", property_type: "Restaurant", style: "Industrial warm", is_featured: true,
    summary: "A large floor broken into intimate territories.",
    body: "Big dining rooms feel empty until they are full. Changes in ceiling, seating and light divide this floor into smaller rooms without walls, and keep staff routes clear of the tables.",
    cover_url: img("ember-floor"),
    images: [
      { url: img("ember-floor"), alt: "Restaurant floor with red chairs, timber tables and a dark exposed ceiling" },
      { url: img("ember-booth"), alt: "Pale green booth seating surrounded by planting" },
    ],
  }),
  concept({
    slug: "olive-apartment", title: "Olive apartment", category: "residential", property_type: "Apartment", style: "Natural", is_featured: true,
    summary: "Muted green walls and woven texture in a compact plan.",
    body: "Painting walls and trim the same soft green hides the edges of small rooms. Cane, jute and linen add the detail, so the furniture can stay simple and light on its feet.",
    cover_url: img("olive-living"),
    images: [
      { url: img("olive-living"), alt: "Olive living room with woven pendants and a leather pouffe" },
      { url: img("olive-bedroom"), alt: "Bedroom with sage walls, hanging plants and rust cushions" },
      { url: img("olive-dining"), alt: "Dining table with green velvet chairs under a round mirror" },
    ],
  }),
  concept({
    slug: "nocturne-suite", title: "Nocturne suite", category: "renovation", property_type: "Apartment", style: "Dark contemporary", is_featured: false,
    summary: "A bedroom and bath drawn in charcoal and pale stone.",
    body: "Dark walls make a bedroom quieter at night. The palette continues into the bath, where large-format stone and round mirrors keep joints to a minimum.",
    cover_url: img("nocturne-bedroom"),
    images: [
      { url: img("nocturne-bedroom"), alt: "Bedroom with charcoal walls, channelled bed and brass light" },
      { url: img("nocturne-bath"), alt: "Grey stone bathroom with round mirrors and black basins" },
    ],
  }),
  concept({
    slug: "gallery-office", title: "Gallery office", category: "commercial", property_type: "Office", style: "Minimal", is_featured: false,
    summary: "A workplace arranged like a sequence of rooms.",
    body: "A long corridor becomes an orientation device, with quiet rooms on one side and shared settings at the end where the daylight is best.",
    cover_url: img("gallery-office-hall"),
    images: [
      { url: img("gallery-office-hall"), alt: "Dark office corridor with concrete floor and glazed partitions" },
      { url: img("gallery-office-lounge"), alt: "Office lounge with timber floor, planting and green chairs" },
    ],
  }),
  concept({
    slug: "teal-residence", title: "Teal residence", category: "renovation", property_type: "Apartment", style: "Eclectic", is_featured: false,
    summary: "One saturated wall resets a plain living room.",
    body: "Not every renovation moves walls. Here a deep colour, tan leather and a disciplined picture hang change how the room feels without touching the plan.",
    cover_url: img("teal-living"),
    images: [
      { url: img("teal-living"), alt: "Teal living room with a tan leather sofa and framed prints" },
      { url: img("teal-console"), alt: "Cane-fronted console under a round mirror with a black chair" },
    ],
  }),
  concept({
    slug: "atelier-store", title: "Atelier store", category: "commercial", property_type: "Retail", style: "Crafted", is_featured: false,
    summary: "Shelving as architecture, product as colour.",
    body: "Dark joinery recedes so the merchandise supplies the colour. Lighting is tied to the shelves, not the ceiling, and the shopfront is treated as the first display.",
    cover_url: img("atelier-store"),
    images: [
      { url: img("atelier-store"), alt: "Clothing store with dark timber shelving and industrial pendants" },
      { url: img("atelier-front"), alt: "Deep blue shopfront with lamps in the windows" },
    ],
  }),
  concept({
    slug: "graphite-kitchen", title: "Graphite kitchen", category: "renovation", property_type: "Modular kitchen", style: "Contemporary", is_featured: false,
    summary: "Handleless graphite fronts and one veined slab.",
    body: "Tall units collect the appliances along one wall so the worktop can stay clear. Under-cabinet light does the practical work and the stone does the decorative work.",
    cover_url: img("graphite-kitchen"),
    images: [
      { url: img("graphite-kitchen"), alt: "Graphite kitchen with veined white worktop and timber floor" },
      { url: img("graphite-tap"), alt: "Brushed brass tap over a white sink with fresh herbs" },
    ],
  }),
];

export const faqs: { question: string; answer: string; topic: string }[] = [
  { topic: "Starting", question: "What happens after I send an enquiry?", answer: "It is recorded and reviewed by our team, who contact you on the number or email you gave. If you have an account with the same verified email address, you can follow its status there." },
  { topic: "Starting", question: "What should I have ready for a consultation?", answer: "A floor plan if you have one, a few photographs of the space, a rough budget and the date you need it finished. None of these is essential. We can begin with a conversation." },
  { topic: "Starting", question: "Is my preferred consultation time guaranteed?", answer: "No. The time you pick is a request. It stays pending until a team member confirms it or suggests another time." },
  { topic: "Design", question: "Can you work with furniture I already own?", answer: "Yes. Tell us what is staying during the consultation and we will measure it and plan around it." },
  { topic: "Design", question: "Do you take on single rooms?", answer: "Yes. A kitchen, a bedroom or a reception area can be designed on its own." },
  { topic: "Cost", question: "How is the cost of a project worked out?", answer: "It depends on area, the amount of joinery and civil work, and the finishes you choose. You receive an itemised quotation to review and accept, decline or ask to have revised." },
  { topic: "Cost", question: "Is the budget estimate a quotation?", answer: "No. It is an indicative range to help with planning. Only an itemised quotation shared with you is an offer." },
  { topic: "Delivery", question: "How will I know how the work is going?", answer: "Your project page shows its stage and milestones, with the updates and documents our team publishes to you." },
  { topic: "Delivery", question: "Which cities do you serve?", answer: "Pune, Mumbai, Thane, Navi Mumbai, Nashik and Nagpur." },
];

export const cities = [
  { slug: "pune", name: "Pune", image: img("city-pune"), line: "Room to grow.", intro: "From bungalows in established neighbourhoods to new towers in the west, Pune homes tend to offer generous living rooms and balconies worth planning properly.", notes: ["Balconies planned as rooms, with monsoon-ready finishes", "Study and work settings that can close off from the living room", "Bungalow renovations that keep stone, timber and original openings"] },
  { slug: "mumbai", name: "Mumbai", image: img("city-mumbai"), line: "Every inch, considered.", intro: "Mumbai rewards precision. Compact plans, tight lifts and society working hours all shape the design before a colour is chosen.", notes: ["Storage built into the thickness of walls and beds", "Finishes chosen for humidity and salt air", "Deliveries and work sequenced around society rules"] },
  { slug: "thane", name: "Thane", image: img("city-thane"), line: "Family homes, better planned.", intro: "Thane's towers and townships house families of three generations. Good layouts give each of them privacy without losing the shared table.", notes: ["Bedrooms that suit children now and later", "Kitchens for more than one cook", "Grab rails, lighting and floors for older relatives"] },
  { slug: "navi-mumbai", name: "Navi Mumbai", image: img("city-navi-mumbai"), line: "A planned city, a planned home.", intro: "Regular plots and newer buildings give a clean starting point. The work lies in giving a standard plan a character of its own.", notes: ["Possession-ready layouts for new apartments", "Offices and clinics planned around services", "Light-filtering treatments for wide west-facing glazing"] },
  { slug: "nashik", name: "Nashik", image: img("city-nashik"), line: "Open air, warm materials.", intro: "Row houses, farmhouses and villas give Nashik interiors something rare: ground, sky and time to enjoy both.", notes: ["Verandahs and courtyards treated as living rooms", "Local stone and timber brought indoors", "Weekend homes that can be closed up safely"] },
  { slug: "nagpur", name: "Nagpur", image: img("city-nagpur"), line: "Cool, calm, shaded.", intro: "Summers in Nagpur make comfort a design question. Shade, cross-ventilation and cool floors come before decoration.", notes: ["Sun-aware furniture layouts and window treatments", "Stone and terrazzo floors that stay cool", "Independent houses planned for two or more households"] },
] as const;

export const processSteps = [
  { n: "01", title: "Discover", text: "You tell us about the space, the people using it and what is not working.", you: "Share a plan, photographs and priorities", us: "Review the brief and confirm a consultation" },
  { n: "02", title: "Consult", text: "We meet on site or by video to measure, question and listen.", you: "Walk us through a normal day", us: "Survey the space and set the scope" },
  { n: "03", title: "Design", text: "Layouts first, then materials, light and furniture as one scheme.", you: "Respond to options", us: "Develop plans, views and samples" },
  { n: "04", title: "Approve", text: "An itemised quotation and final drawings, agreed before work begins.", you: "Accept, decline or ask for revisions", us: "Issue drawings and a quotation in your account" },
  { n: "05", title: "Execute", text: "Work on site, with milestones and updates you can follow.", you: "Follow progress in your account", us: "Coordinate trades and publish updates" },
  { n: "06", title: "Handover", text: "A joint walk-through, a snag list, and the keys.", you: "Walk through and note anything amiss", us: "Close snags and hand over documents" },
] as const;

export const propertyTypes = ["Apartment", "Villa or bungalow", "Row house", "Office", "Retail", "Restaurant or hospitality", "Other"] as const;
export const budgetRanges = ["Under ₹5 lakh", "₹5–10 lakh", "₹10–25 lakh", "₹25–50 lakh", "Above ₹50 lakh", "Not sure yet"] as const;
export const slots = [["10:00", "10:00 am"], ["12:00", "12:00 noon"], ["14:00", "2:00 pm"], ["16:00", "4:00 pm"], ["18:00", "6:00 pm"]] as const;
export const modes = [["video_call", "Video call"], ["phone_call", "Phone call"], ["site_visit", "Site visit"]] as const;
