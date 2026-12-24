/* DwellWell Estates — property inventory, v2 (24 Dec 2026).
   1) DwellWell's own 8 listings (from DwellWell's current site) = "DwellWell pick".
   2) The projects listed on the reference site Dave gave (homznspace.com /map/ list, read 24 Dec 2026):
      name, builder, locality, BHK and "from" price only. Builder is read from the project name.
      Status, sizes and RERA numbers were not published there: DwellWell confirms them before sharing.
   Map pins sit on the locality centre (approximate), not the exact site.
   Prices marked * are indicative "from" prices and change with the builder's price sheet. */
window.DW = {
  wa: "919148502930", // DwellWell WhatsApp (confirm: 91485 02930 vs 91485 12930)
  phone: "+91 91485 02930",

  // Approximate locality centres [lat, lng]
  geo: {
    // Bengaluru · North
    "Yelahanka": [13.1007, 77.5963], "Hunsumarahalli, Yelahanka": [13.118, 77.605], "Devanahalli": [13.2437, 77.7172],
    "Shettigere": [13.185, 77.655], "Hennur": [13.0358, 77.64], "Hennur Road": [13.046, 77.646], "Doddaballapura": [13.2925, 77.537],
    "Jangamakote": [13.265, 77.83], "Hebbal": [13.0358, 77.597], "Bagalur": [13.135, 77.665], "Thanisandra Road": [13.06, 77.63],
    "Chikkagubbi": [13.055, 77.675], "KIADB Aerospace Park": [13.15, 77.68], "IVC Road, Devanahalli": [13.225, 77.7],
    "KIADB Tech Park Phase 2": [13.16, 77.69], "Nagavara": [13.045, 77.62], "Thanisandra": [13.058, 77.632],
    // East
    "KR Puram": [13.007, 77.695], "Kadugodi": [12.998, 77.76], "Gunjur": [12.927, 77.738], "Bhodanahosahalli": [12.995, 77.8],
    "Chichuraganapalli": [12.8, 77.73], "Sarjapur Road": [12.9, 77.7], "Sompura Gate": [12.86, 77.776], "Hagadur": [12.983, 77.74],
    "Budigere": [13.06, 77.76], "Whitefield-Kadugodi Road": [12.99, 77.755], "Mullur": [12.905, 77.72], "Whitefield": [12.9698, 77.75],
    "Soukya Road": [12.985, 77.78], "Off Sarjapur Road": [12.88, 77.73], "Sarjapur": [12.859, 77.786], "Attibele": [12.778, 77.771],
    "Varthur Road": [12.94, 77.73],
    // South
    "Hullahalli": [12.82, 77.57], "JP Nagar": [12.906, 77.585], "Kanakapura Road": [12.87, 77.545], "Electronic City": [12.845, 77.66],
    "Singasandra": [12.88, 77.64], "Chandapura": [12.8, 77.7], "Kudlu Gate": [12.89, 77.64], "Jigani": [12.785, 77.64],
    "Bannerghatta Road": [12.86, 77.595], "Huskur": [12.83, 77.69], "Hosur Road": [12.88, 77.645], "Gottigere": [12.855, 77.59],
    "Begur": [12.875, 77.63], "Kudlu": [12.88, 77.655], "Anekal": [12.708, 77.697], "Hebbagodi": [12.825, 77.68],
    // West
    "Kumbalgodu": [12.88, 77.44], "Rajarajeshwari Nagar": [12.925, 77.515], "RR Nagar": [12.925, 77.515], "Kengeri": [12.912, 77.483],
    "Nelamangala": [13.097, 77.393], "Hejjala": [12.835, 77.415], "Banashankari 6th Stage": [12.895, 77.52], "Tumkur Road": [13.045, 77.505],
    "Hemmigepura": [12.89, 77.5], "Mysore Road": [12.93, 77.51], "Bidadi": [12.797, 77.388], "Magadi Road": [12.985, 77.48],
    "Doddabele": [12.89, 77.42], "Rajajinagar": [12.991, 77.554],
    // Central
    "Mission Road": [12.958, 77.588], "Indiranagar": [12.978, 77.64], "Sudhama Nagar": [12.955, 77.59], "Frazer Town": [12.998, 77.613],
    "Richmond Road": [12.965, 77.605], "Banaswadi": [13.014, 77.651],
    // Hyderabad
    "Kukatpally": [17.4948, 78.3996], "Kompally": [17.535, 78.488], "Gowdavelli": [17.59, 78.47], "Bachupally": [17.545, 78.38],
    "Tellapur": [17.465, 78.285], "Moti Nagar": [17.453, 78.425], "Nallagandla": [17.47, 78.31], "Gundlapochampally": [17.575, 78.475],
    "Isnapur": [17.545, 78.2], "Miyapur": [17.496, 78.357], "Kondapur": [17.465, 78.36], "Balanagar": [17.47, 78.445],
    "Gachibowli": [17.44, 78.348], "Patancheru": [17.533, 78.265], "Pedda Amberpet": [17.33, 78.64], "Pocharam": [17.42, 78.66],
    "Attapur": [17.375, 78.43], "Rajendra Nagar": [17.32, 78.4], "Tukkuguda": [17.205, 78.48], "Adibatla": [17.23, 78.58],
    "Shadnagar": [17.07, 78.2], "Shamshabad": [17.25, 78.43], "Pharma City": [17.1, 78.65], "Bandlaguda Jagir": [17.355, 78.38],
    "Osman Nagar": [17.42, 78.3], "Kokapet": [17.4, 78.335], "Financial District": [17.415, 78.345], "Gopanpally": [17.455, 78.32],
    "Kollur": [17.455, 78.255], "Moosapet": [17.465, 78.425], "Puppalaguda": [17.395, 78.375], "Neopolis": [17.4, 78.33],
    "Somajiguda": [17.425, 78.46]
  },

  // Placeholder photos (public-domain Unsplash via Wikimedia Commons), not the projects themselves.
  pool: {
    Apartments: [
      "7/78/Modern_apartment_building_%28Unsplash%29.jpg", "7/73/Apartment_High_Rise_Building_%28Unsplash%29.jpg",
      "e/e9/Blue_and_orange_apartment_%28Unsplash%29.jpg", "1/1d/Red_apartment_building_%28Unsplash%29.jpg",
      "c/c5/Brown_apartment_building_%28Unsplash%29.jpg"
    ],
    Villas: ["9/98/Cozy_white_house_%28Unsplash%29.jpg", "9/9a/Forest_house_%28Unsplash%29.jpg", "4/41/House_and_Mountain_%28Unsplash%29.jpg", "9/91/House_on_a_hill_%28Unsplash%29.jpg"],
    Plots: ["e/ee/Tree_in_green_wheat_field_%28Unsplash%29.jpg", "f/f6/Field_in_sunrise_%28Unsplash%29.jpg", "6/67/Kleefeld_field_landscape_%28Unsplash%29.jpg", "d/d2/Wheat_Field_%28Unsplash%29.jpg"],
    Inside: [
      "e/ea/Living_room_%28Unsplash%29.jpg", "2/26/Blue_white_kitchen_interior_%28Unsplash%29.jpg", "0/02/Cozy_interior_with_a_sofa_%28Unsplash%29.jpg",
      "c/c3/Kitchen_%28Unsplash%29.jpg", "9/9f/Minimal_creative_interior_%28Unsplash%29.jpg", "2/29/NY_loft_bedroom_%28Unsplash%29.jpg",
      "8/89/Spacious_interior_windows_%28Unsplash%29.jpg", "2/27/Home_Sweet_Home_Pt._4_%28Unsplash%29.jpg", "9/93/White_room_decoration_%28Unsplash%29.jpg"
    ]
  },

  // 1) DwellWell's own listings (full detail)
  own: [
    { slug: "divyasree-the-quiet-side", name: "DivyaSree The Quiet Side", builder: "DivyaSree", type: "Apartments", locality: "Yelahanka", zone: "North", city: "Bengaluru",
      tagline: "Premium residences where luxury meets tranquillity", config: ["3 BHK"], priceFrom: 299, priceLabel: "₹2.99 Cr onwards*", status: "Under construction", badges: ["DwellWell pick", "Premium"],
      facts: { Homes: "3 BHK apartments", Location: "Yelahanka", Builder: "DivyaSree" }, units: [{ type: "3 BHK", size: "On request", price: "From ₹2.99 Cr*" }],
      highlights: ["Spacious family homes", "Growth-corridor connectivity", "Quiet, low-density setting"] },
    { slug: "nikoo-homes-9", name: "Nikoo Homes 9, Bhartiya Garden Hill", builder: "Bhartiya Urban", type: "Apartments", locality: "Bagalur", zone: "North", city: "Bengaluru",
      tagline: "By Bhartiya Urban, on 13.5 acres", config: ["1 BHK", "2 BHK", "3 BHK loft"], priceFrom: 88, priceLabel: "₹88 L onwards*", status: "Under construction", badges: ["DwellWell pick", "New launch"],
      facts: { Homes: "1 BHK to 3 BHK loft", Land: "13.5 acres", Builder: "Bhartiya Urban", From: "₹88 lakh*" }, units: [{ type: "1 BHK to 3 BHK loft", size: "On request", price: "From ₹88 lakh*" }],
      highlights: ["Near KIADB Aerospace Park", "13.5-acre master plan", "Loft homes available"] },
    { slug: "sobha-oakshire", name: "Sobha Oakshire", builder: "Sobha", type: "Villas", locality: "IVC Road, Devanahalli", zone: "North", city: "Bengaluru",
      tagline: "A ready-to-move luxury villa", config: ["4 BHK + servant room"], priceFrom: null, priceLabel: "Price on request", status: "Ready to move", badges: ["DwellWell pick", "Ready to move"],
      facts: { Villa: "4 BHK + servant room", Size: "3,442 sq ft", Facing: "East, 100% Vastu", Builder: "Sobha" }, units: [{ type: "4 BHK villa + servant room", size: "3,442 sq ft", price: "On request" }],
      highlights: ["East facing, 100% Vastu", "Ready to move", "IVC Road, near the airport"] },
    { slug: "bulwark-highgrove", name: "Bulwark Highgrove", builder: "Bulwark", type: "Plots", locality: "IVC Road, Devanahalli", zone: "North", city: "Bengaluru", jitter: 1,
      tagline: "32+ acres of master-planned plotted development", config: ["1,200 sq ft", "1,500 sq ft", "2,400 sq ft"], priceFrom: null, priceLabel: "Price on request", status: "Phase 1 · limited plots*", badges: ["DwellWell pick", "Limited plots"],
      facts: { "Plot sizes": "1,200 · 1,500 · 2,400 sq ft", Land: "32+ acres", "Phase 1": "Limited plots left*", "Phase 3": "Villas, upcoming" },
      units: [{ type: "Plot", size: "1,200 sq ft", price: "On request" }, { type: "Plot", size: "1,500 sq ft", price: "On request" }, { type: "Plot", size: "2,400 sq ft", price: "On request" }],
      highlights: ["Near the airport and STRR", "Stonehill and Harrow schools close by", "Amity University nearby"] },
    { slug: "prestige-park-lane", name: "Prestige Park Lane", builder: "Prestige", type: "Apartments", locality: "KIADB Tech Park Phase 2", zone: "North", city: "Bengaluru",
      tagline: "Very few units left", config: ["1 BHK", "3 BHK"], priceFrom: null, priceLabel: "Price on request", status: "Few units left", badges: ["DwellWell pick", "Few units left"],
      facts: { Homes: "1 BHK & 3 BHK", Access: "STRR connectivity", Builder: "Prestige" }, units: [{ type: "1 BHK", size: "On request", price: "On request" }, { type: "3 BHK", size: "On request", price: "On request" }],
      highlights: ["STRR connectivity", "Next to KIADB Tech Park Phase 2", "Very few units left"] },
    { slug: "karle-vario", name: "Karle Vario", builder: "Karle", type: "Apartments", locality: "Nagavara", zone: "North", city: "Bengaluru",
      tagline: "3 acres · 400 premium homes · 2 towers of 4B + G + 34 floors", config: ["2 BHK", "3 BHK"], priceFrom: 175, priceLabel: "₹1.75 Cr onwards · rent from ₹50,000/mo", status: "Buy or rent", badges: ["DwellWell pick", "Rent or buy"],
      facts: { Land: "3 acres", Homes: "400", Towers: "2 × 4B + G + 34", Builder: "Karle" },
      units: [{ type: "2 BHK", size: "1,168 sq ft", price: "Buy ₹1.75 Cr · Rent ₹50,000/mo" }, { type: "3 BHK", size: "1,640 sq ft", price: "Buy ₹2.30 Cr · Rent ₹65,000/mo" }],
      highlights: ["High-rise living, 34 floors", "Available to buy or rent", "Only 400 homes on 3 acres"] },
    { slug: "purva-atmosphere", name: "Purva Atmosphere", builder: "Puravankara", type: "Apartments", locality: "Thanisandra", zone: "North", city: "Bengaluru",
      tagline: "2, 3 & 4 BHK homes with a signature Sky Club", config: ["2 BHK", "3 BHK", "4 BHK"], priceFrom: 240, priceLabel: "Resale ₹2.40 Cr onwards · rent from ₹70,000/mo", status: "Rentals and resale", badges: ["DwellWell pick", "Resale"],
      facts: { Homes: "2, 3 & 4 BHK", Feature: "Sky Club", Builder: "Puravankara" },
      units: [{ type: "3 BHK (rent)", size: "1,689 sq ft", price: "From ₹70,000/mo" }, { type: "3 BHK (resale)", size: "On request", price: "From ₹2.40 Cr" }],
      highlights: ["Minutes from Manyata Tech Park", "Hebbal and Airport Road access", "Signature Sky Club"] },
    { slug: "embassy-yelahanka", name: "Embassy Group township", builder: "Embassy", type: "Townships", locality: "Yelahanka", zone: "North", city: "Bengaluru", jitter: 1,
      tagline: "A 200-acre integrated township: 100 acres of tech park, 100 acres of homes", config: ["Apartments", "Villas"], priceFrom: null, priceLabel: "EOI open · price on launch", status: "Pre-launch · EOI open", badges: ["DwellWell pick", "Pre-launch"],
      facts: { Land: "200 acres", Homes: "Luxury apartments, premium villas", Status: "EOI now open", Builder: "Embassy Group" }, units: [{ type: "Apartments and villas", size: "On launch", price: "On launch" }],
      highlights: ["Integrated township with a tech park", "Early EOI before launch", "Yelahanka, North Bengaluru"] }
  ],

  // 2) Projects from the reference list: [name, builder, locality, BHK ("" = plots/villa plots), from price in lakh]
  //    Grouped by city and zone. Type comes from the name (plots / villas), else apartments.
  list: {
    "Bengaluru|North": [
      ["Tula Whispers of Trees", "Tula", "Hunsumarahalli, Yelahanka", "3, 3.5, 4", 228],
      ["Sambhav Rise of Aura", "Sambhav", "Yelahanka", "2, 2.5, 3, 3.5", 130],
      ["Embassy Glade (plots)", "Embassy", "Devanahalli", "", 353],
      ["Santorra at Godrej MSR City", "Godrej", "Shettigere", "2, 3", 132],
      ["Sobha ParqCity", "Sobha", "Hennur", "1, 2, 3, 4", 113],
      ["Century Kindle", "Century", "Yelahanka", "2, 3, 4", 121],
      ["Purva Horizon", "Puravankara", "Hennur Road", "3, 3.5, 4.5", 277],
      ["Embassy Astra", "Embassy", "Hebbal", "3, 4", 430],
      ["Laurel and Maple at Brigade Orchards", "Brigade", "Devanahalli", "1, 2, 3", 83],
      ["Kalyani Living Tree", "Kalyani", "Bagalur", "2, 2.5, 3", 82],
      ["Prestige Avon", "Prestige", "Thanisandra Road", "2, 3", 173],
      ["Assetz City of Palms (plots)", "Assetz", "Devanahalli", "", 108]
    ],
    "Bengaluru|East": [
      ["Assetz Codename Sky Life", "Assetz", "KR Puram", "3", 320],
      ["Embassy Millennium", "Embassy", "Bhodanahosahalli", "2, 3", 147],
      ["Adarsh Forest Glen (plots)", "Adarsh", "Sarjapur Road", "", 189],
      ["My Home Codename Anandam", "My Home", "Budigere", "2, 3, 4", 162],
      ["Mana Skanda The Right Life Forest Province", "Mana", "Sarjapur Road", "2, 3, 3.5, 4", 166],
      ["Brigade Autograph", "Brigade", "Whitefield-Kadugodi Road", "1, 2, 3, 4", 101],
      ["Sobha Aurelia", "Sobha", "Mullur", "1, 2, 3, 4", 128],
      ["Godrej Florenne Villas", "Godrej", "Soukya Road", "", 540],
      ["Sumadhura Belfort", "Sumadhura", "Soukya Road", "2, 2.5, 3", 140],
      ["Prestige Garden Breeze", "Prestige", "Sarjapur Road", "3", 177]
    ],
    "Bengaluru|South": [
      ["42 Estates In the Wake of Light", "42 Estates", "JP Nagar", "3, 4", 208],
      ["Purva Hallmark", "Puravankara", "Kanakapura Road", "3", 295],
      ["Splendid Evora", "Splendid", "Electronic City", "3, 4", 189],
      ["Signature Regal", "Signature", "Chandapura", "2, 3", 113],
      ["Pride Green Avenue (plots)", "Pride", "Jigani", "", 85],
      ["Godrej Vanantara", "Godrej", "Bannerghatta Road", "2, 3, 3.5, 4", 158],
      ["Arvind Skycrest", "Arvind", "Gottigere", "2, 2.5, 3, 4", 131],
      ["Assetz Mizumi Reserve", "Assetz", "Kudlu", "3, 4", 256],
      ["Purva Silver Sky", "Puravankara", "Hebbagodi", "3, 4, 5", 255]
    ],
    "Bengaluru|West": [
      ["Casagrand Moondance", "Casagrand", "Kumbalgodu", "1, 2, 3", 68],
      ["Sattva Aaranya", "Sattva", "Rajarajeshwari Nagar", "3, 3.5, 4", 334],
      ["Provident Sunworth", "Provident", "Mysore Road", "2, 3", 91],
      ["Sattva Green Groves (plots)", "Sattva", "Nelamangala", "", 87],
      ["Pride Altius", "Pride", "Tumkur Road", "3", 121],
      ["Purva Blubelle", "Puravankara", "Magadi Road", "3", 235],
      ["Brigade Horizon", "Brigade", "Mysore Road", "1, 2, 3, 4", 44]
    ],
    "Bengaluru|Central": [
      ["TVS Emerald Cascadia", "TVS Emerald", "Mission Road", "4", 928],
      ["Century Regalia", "Century", "Indiranagar", "2, 3", 565],
      ["Phoenix Kessaku", "Phoenix", "Rajajinagar", "3, 4, 5", 1090],
      ["Koncept Ambience Downtown", "Koncept", "Banaswadi", "3, 4", 452]
    ]
  }
};
/* Removed 24 Dec (Dave: "50 locations, Bangalore only"): all Hyderabad projects and 61 Bengaluru ones.
   Hyderabad kept below (unused) in case DwellWell sells there later. */
const __REMOVED_HYD = {
    "Hyderabad|North": [
      ["Godrej Brooklyn Avenue", "Godrej", "Kukatpally", "3, 4", 219],
      ["Amrutha Sarovar", "Amrutha", "Kompally", "2, 3", 67],
      ["Amrutha Sagar", "Amrutha", "Kompally", "2, 3", 54],
      ["Casagrand Belair Villas", "Casagrand", "Gowdavelli", "5", 340],
      ["Candeur Eternia", "Candeur", "Bachupally", "2, 2.5, 3", 109],
      ["Prestige Golden Grove", "Prestige", "Tellapur", "2, 3, 4", 104],
      ["Brigade Manor", "Brigade", "Moti Nagar", "3, 4", 225],
      ["Brigade Enclave", "Brigade", "Moti Nagar", "3, 4", 210],
      ["Tridasa Rise", "Tridasa", "Nallagandla", "3, 4", 141],
      ["NSL Nakshatra", "NSL", "Kukatpally", "3, 4", 210],
      ["Casagrand Evon", "Casagrand", "Kompally", "3, 4", 150],
      ["Urbanrise Opulence", "Urbanrise", "Bachupally", "3", 102],
      ["ASBL Landmark", "ASBL", "Kukatpally", "3, 3.5, 4", 143],
      ["Bhanodaya Crystal", "Bhanodaya", "Gundlapochampally", "2, 3", 75],
      ["Anvita High9", "Anvita", "Tellapur", "2, 3", 118],
      ["Ramky Nextown", "Ramky", "Isnapur", "2", 56],
      ["Saket Bhusatva Phase 2", "Saket", "Kompally", "3, 4", 203],
      ["Candeur Twins", "Candeur", "Miyapur", "3", 120],
      ["Urbanrise The World of Joy", "Urbanrise", "Miyapur", "3", 83],
      ["Vasavi Skyla", "Vasavi", "Kondapur", "3, 4, 5", 208],
      ["Ramky One Orbit", "Ramky", "Nallagandla", "2, 2.5, 3", 95],
      ["Raghuram A2A Homeland", "Raghuram", "Balanagar", "3", 133],
      ["Ambience Park View", "Ambience", "Gachibowli", "3", 164],
      ["Ramky One Symphony", "Ramky", "Patancheru", "2, 3", 69]
    ],
    "Hyderabad|East": [
      ["Maytri Ambhuja Villas", "Maytri", "Pedda Amberpet", "", 354],
      ["ASBL Springs", "ASBL", "Pocharam", "2, 3", 74]
    ],
    "Hyderabad|South": [
      ["Casagrand GS Infinity", "Casagrand", "Attapur", "3, 4", 187],
      ["Casagrand Vybe Villas", "Casagrand", "Rajendra Nagar", "4", 462],
      ["Bridge Epsilon Villas", "Bridge", "Tukkuguda", "4", 669],
      ["Godrej Regal Pavilion", "Godrej", "Rajendra Nagar", "2, 3, 3.5, 4", 112],
      ["Prestige Spring Heights", "Prestige", "Rajendra Nagar", "3, 4", 124],
      ["IRA The Square Villas", "IRA", "Adibatla", "4", 334],
      ["Urbanrise Galleria Gardens", "Urbanrise", "Shadnagar", "", 40],
      ["Prestige City Hyderabad", "Prestige", "Shamshabad", "2.5, 3, 3.5, 4", 114],
      ["Urbanrise Silpa Botanica (plots)", "Urbanrise", "Pharma City", "", 99],
      ["Sumadhura Gardens by the Brook", "Sumadhura", "Shamshabad", "2, 2.5, 3", 100],
      ["Vaishnavi Houdini", "Vaishnavi", "Bandlaguda Jagir", "2, 3", 76],
      ["The Pearl at Provident Kenworth", "Provident", "Rajendra Nagar", "3", 34]
    ],
    "Hyderabad|West": [
      ["Vaishno Skyvue", "Vaishno", "Osman Nagar", "3", 174],
      ["Candeur Arbora", "Candeur", "Kukatpally", "3", 130],
      ["Godrej Epoque", "Godrej", "Kokapet", "3, 3.5, 4", 299],
      ["Brigade Barcelona", "Brigade", "Kokapet", "3, 4", 380],
      ["AVIRA by AVR", "AVR", "Kokapet", "3, 3.5", 210],
      ["Aurum by Sree Varaaha", "Sree Varaaha", "Financial District", "4", 384],
      ["ONE by MSN", "MSN", "Kokapet", "4", 820],
      ["DSR CIEL", "DSR", "Gopanpally", "3", 187],
      ["Sattva Lago", "Sattva", "Kokapet", "3, 3.5, 4", 412],
      ["Rajapushpa Skyra", "Rajapushpa", "Kokapet", "3, 4", 287],
      ["Abhinandana Vrinda Villas", "Abhinandana", "Kollur", "4", 319],
      ["Vajra West City", "Vajra", "Tellapur", "2.5, 3", 110],
      ["SSI Fortune Grande", "SSI", "Kokapet", "3.5, 4", 330],
      ["Anvita Ivana", "Anvita", "Kollur", "2, 3", 104],
      ["Vian Vayu", "Vian", "Kollur", "3", 90],
      ["Lansum Elena", "Lansum", "Kokapet", "3, 4", 312],
      ["Cybercity Stone Ridge", "Cybercity", "Moosapet", "2, 3, 4", 121],
      ["ASBL Broadway", "ASBL", "Financial District", "3", 199],
      ["Lansum Encanto", "Lansum", "Puppalaguda", "3, 4", 516],
      ["Vian Mrida", "Vian", "Kollur", "2, 3", 84],
      ["Moonglade Apartments", "Moonglade", "Kokapet", "3, 4", 150],
      ["Godrej Madison Avenue", "Godrej", "Kokapet", "3, 3.5, 4", 320],
      ["Brigade Gateway Neopolis", "Brigade", "Neopolis", "3, 4", 460],
      ["DSR Altitudes", "DSR", "Osman Nagar", "3", 185]
    ],
    "Hyderabad|Central": [
      ["Sobha Waterfront", "Sobha", "Somajiguda", "3, 4", 350]
    ]
};
