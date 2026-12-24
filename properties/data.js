/* DwellWell Estates — property inventory.
   Source: the projects DwellWell already publishes on its current site.
   Prices marked * are indicative; DwellWell confirms the latest price sheet.
   To add a property: copy one block, change the fields, save. */
window.DW = {
  wa: "919148502930", // DwellWell WhatsApp (confirm: 91485 02930 vs 91485 12930)
  phone: "+91 91485 02930",
  properties: [
    {
      slug: "divyasree-the-quiet-side",
      photos: ["https://upload.wikimedia.org/wikipedia/commons/thumb/7/78/Modern_apartment_building_%28Unsplash%29.jpg/3840px-Modern_apartment_building_%28Unsplash%29.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/e/ea/Living_room_%28Unsplash%29.jpg/3840px-Living_room_%28Unsplash%29.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/2/26/Blue_white_kitchen_interior_%28Unsplash%29.jpg/3840px-Blue_white_kitchen_interior_%28Unsplash%29.jpg"], // placeholders: public-domain Unsplash photos via Wikimedia Commons, not this project
      name: "DivyaSree The Quiet Side",
      type: "Apartments",
      locality: "Yelahanka",
      area: "North Bengaluru",
      tagline: "Premium residences where luxury meets tranquillity",
      config: ["3 BHK"],
      priceFrom: null, priceLabel: "Price on request",
      status: "Under construction",
      badges: ["Premium"],
      facts: { Homes: "3 BHK apartments", Location: "Yelahanka", Builder: "DivyaSree" },
      units: [{ type: "3 BHK", size: "On request", price: "On request" }],
      highlights: ["Spacious family homes", "Growth-corridor connectivity", "Quiet, low-density setting"],
      hue: 205
    },
    {
      slug: "nikoo-homes-9",
      photos: ["https://upload.wikimedia.org/wikipedia/commons/thumb/7/73/Apartment_High_Rise_Building_%28Unsplash%29.jpg/3840px-Apartment_High_Rise_Building_%28Unsplash%29.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/0/02/Cozy_interior_with_a_sofa_%28Unsplash%29.jpg/3840px-Cozy_interior_with_a_sofa_%28Unsplash%29.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c3/Kitchen_%28Unsplash%29.jpg/3840px-Kitchen_%28Unsplash%29.jpg"], // placeholders: public-domain Unsplash photos via Wikimedia Commons, not this project
      name: "Nikoo Homes 9, Bhartiya Garden Hill",
      type: "Apartments",
      locality: "Bagalur",
      area: "KIADB Aerospace Park",
      tagline: "By Bhartiya Urban, on 13.5 acres",
      config: ["1 BHK", "2 BHK", "3 BHK loft"],
      priceFrom: 88, priceLabel: "₹88 lakh onwards*",
      status: "Under construction",
      badges: ["New launch"],
      facts: { Homes: "1 BHK to 3 BHK loft", Land: "13.5 acres", Builder: "Bhartiya Urban", From: "₹88 lakh*" },
      units: [{ type: "1 BHK to 3 BHK loft", size: "On request", price: "From ₹88 lakh*" }],
      highlights: ["Near KIADB Aerospace Park", "13.5-acre master plan", "Loft homes available"],
      hue: 160
    },
    {
      slug: "sobha-oakshire",
      photos: ["https://upload.wikimedia.org/wikipedia/commons/thumb/9/98/Cozy_white_house_%28Unsplash%29.jpg/3840px-Cozy_white_house_%28Unsplash%29.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/9/9a/Forest_house_%28Unsplash%29.jpg/3840px-Forest_house_%28Unsplash%29.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/9/9f/Minimal_creative_interior_%28Unsplash%29.jpg/3840px-Minimal_creative_interior_%28Unsplash%29.jpg"], // placeholders: public-domain Unsplash photos via Wikimedia Commons, not this project
      name: "Sobha Oakshire",
      type: "Villas",
      locality: "Devanahalli",
      area: "IVC Road",
      tagline: "A ready-to-move luxury villa",
      config: ["4 BHK + servant room"],
      priceFrom: null, priceLabel: "Price on request",
      status: "Ready to move",
      badges: ["Ready to move", "Luxury"],
      facts: { Villa: "4 BHK + servant room", Size: "3,442 sq ft", Facing: "East, 100% Vastu", Builder: "Sobha" },
      units: [{ type: "4 BHK villa + servant room", size: "3,442 sq ft", price: "On request" }],
      highlights: ["East facing, 100% Vastu", "Ready to move", "IVC Road, near the airport"],
      hue: 30
    },
    {
      slug: "bulwark-highgrove",
      photos: ["https://upload.wikimedia.org/wikipedia/commons/thumb/e/ee/Tree_in_green_wheat_field_%28Unsplash%29.jpg/3840px-Tree_in_green_wheat_field_%28Unsplash%29.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/f/f6/Field_in_sunrise_%28Unsplash%29.jpg/3840px-Field_in_sunrise_%28Unsplash%29.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/6/67/Kleefeld_field_landscape_%28Unsplash%29.jpg/3840px-Kleefeld_field_landscape_%28Unsplash%29.jpg"], // placeholders: public-domain Unsplash photos via Wikimedia Commons, not this project
      name: "Bulwark Highgrove",
      type: "Plots",
      locality: "Devanahalli",
      area: "Off IVC Road",
      tagline: "32+ acres of master-planned plotted development",
      config: ["1,200 sq ft", "1,500 sq ft", "2,400 sq ft"],
      priceFrom: null, priceLabel: "Price on request",
      status: "Phase 1 · limited plots*",
      badges: ["Limited plots"],
      facts: { "Plot sizes": "1,200 · 1,500 · 2,400 sq ft", Land: "32+ acres", "Phase 1": "Limited plots left*", "Phase 3": "Villas, upcoming" },
      units: [
        { type: "Plot", size: "1,200 sq ft", price: "On request" },
        { type: "Plot", size: "1,500 sq ft", price: "On request" },
        { type: "Plot", size: "2,400 sq ft", price: "On request" }
      ],
      highlights: ["Near the airport and STRR", "Stonehill and Harrow schools close by", "Amity University nearby"],
      hue: 95
    },
    {
      slug: "prestige-park-lane",
      photos: ["https://upload.wikimedia.org/wikipedia/commons/thumb/e/e9/Blue_and_orange_apartment_%28Unsplash%29.jpg/3840px-Blue_and_orange_apartment_%28Unsplash%29.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/2/29/NY_loft_bedroom_%28Unsplash%29.jpg/3840px-NY_loft_bedroom_%28Unsplash%29.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/8/89/Spacious_interior_windows_%28Unsplash%29.jpg/3840px-Spacious_interior_windows_%28Unsplash%29.jpg"], // placeholders: public-domain Unsplash photos via Wikimedia Commons, not this project
      name: "Prestige Park Lane",
      type: "Apartments",
      locality: "KIADB Tech Park Phase 2",
      area: "North Bengaluru",
      tagline: "Very few units left",
      config: ["1 BHK", "3 BHK"],
      priceFrom: null, priceLabel: "Price on request",
      status: "Few units left",
      badges: ["Few units left"],
      facts: { Homes: "1 BHK & 3 BHK", Access: "STRR connectivity", Builder: "Prestige" },
      units: [
        { type: "1 BHK", size: "On request", price: "On request" },
        { type: "3 BHK", size: "On request", price: "On request" }
      ],
      highlights: ["STRR connectivity", "Next to KIADB Tech Park Phase 2", "Very few units left"],
      hue: 255
    },
    {
      slug: "karle-vario",
      photos: ["https://upload.wikimedia.org/wikipedia/commons/thumb/1/1d/Red_apartment_building_%28Unsplash%29.jpg/3840px-Red_apartment_building_%28Unsplash%29.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/2/27/Home_Sweet_Home_Pt._4_%28Unsplash%29.jpg/3840px-Home_Sweet_Home_Pt._4_%28Unsplash%29.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/9/93/White_room_decoration_%28Unsplash%29.jpg/3840px-White_room_decoration_%28Unsplash%29.jpg"], // placeholders: public-domain Unsplash photos via Wikimedia Commons, not this project
      name: "Karle Vario",
      type: "Apartments",
      locality: "Bengaluru",
      area: "Buy or rent",
      tagline: "3 acres · 400 premium homes · 2 towers of 4B + G + 34 floors",
      config: ["2 BHK", "3 BHK"],
      priceFrom: 175, priceLabel: "₹1.75 Cr onwards · rent from ₹50,000/mo",
      status: "Buy or rent",
      badges: ["Rent or buy"],
      facts: { Land: "3 acres", Homes: "400", Towers: "2 × 4B + G + 34", Builder: "Karle" },
      units: [
        { type: "2 BHK", size: "1,168 sq ft", price: "Buy ₹1.75 Cr · Rent ₹50,000/mo" },
        { type: "3 BHK", size: "1,640 sq ft", price: "Buy ₹2.30 Cr · Rent ₹65,000/mo" }
      ],
      highlights: ["High-rise living, 34 floors", "Available to buy or rent", "Only 400 homes on 3 acres"],
      hue: 340
    },
    {
      slug: "purva-atmosphere",
      photos: ["https://upload.wikimedia.org/wikipedia/commons/thumb/c/c5/Brown_apartment_building_%28Unsplash%29.jpg/3840px-Brown_apartment_building_%28Unsplash%29.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c3/Kitchen_%28Unsplash%29.jpg/3840px-Kitchen_%28Unsplash%29.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/e/ea/Living_room_%28Unsplash%29.jpg/3840px-Living_room_%28Unsplash%29.jpg"], // placeholders: public-domain Unsplash photos via Wikimedia Commons, not this project
      name: "Purva Atmosphere",
      type: "Apartments",
      locality: "Thanisandra",
      area: "Near Manyata Tech Park",
      tagline: "2, 3 & 4 BHK homes with a signature Sky Club",
      config: ["2 BHK", "3 BHK", "4 BHK"],
      priceFrom: 240, priceLabel: "Resale ₹2.40 Cr onwards · rent from ₹70,000/mo",
      status: "Rentals and resale",
      badges: ["Resale", "Rent"],
      facts: { Homes: "2, 3 & 4 BHK", Feature: "Sky Club", Builder: "Puravankara" },
      units: [
        { type: "3 BHK (rent)", size: "1,689 sq ft", price: "From ₹70,000/mo" },
        { type: "3 BHK (resale)", size: "On request", price: "From ₹2.40 Cr" }
      ],
      highlights: ["Minutes from Manyata Tech Park", "Hebbal and Airport Road access", "Signature Sky Club"],
      hue: 190
    },
    {
      slug: "embassy-yelahanka",
      photos: ["https://upload.wikimedia.org/wikipedia/commons/thumb/4/41/House_and_Mountain_%28Unsplash%29.jpg/3840px-House_and_Mountain_%28Unsplash%29.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/9/91/House_on_a_hill_%28Unsplash%29.jpg/3840px-House_on_a_hill_%28Unsplash%29.jpg", "https://upload.wikimedia.org/wikipedia/commons/thumb/d/d2/Wheat_Field_%28Unsplash%29.jpg/3840px-Wheat_Field_%28Unsplash%29.jpg"], // placeholders: public-domain Unsplash photos via Wikimedia Commons, not this project
      name: "Embassy Group township",
      type: "Townships",
      locality: "Yelahanka",
      area: "Pre-launch",
      tagline: "A 200-acre integrated township: 100 acres of tech park, 100 acres of homes",
      config: ["Apartments", "Villas"],
      priceFrom: null, priceLabel: "EOI open · price on launch",
      status: "Pre-launch · EOI open",
      badges: ["Pre-launch"],
      facts: { Land: "200 acres", Homes: "Luxury apartments, premium villas", Status: "EOI now open", Builder: "Embassy Group" },
      units: [{ type: "Apartments and villas", size: "On launch", price: "On launch" }],
      highlights: ["Integrated township with a tech park", "Early EOI before launch", "Yelahanka, North Bengaluru"],
      hue: 50
    }
  ]
};
