export const CITIES_DATA = [
  {
    id: 'bengaluru',
    name: 'Bengaluru',
    hub: 'Indiranagar Hub, 100ft Road',
    subHubs: ['Indiranagar 100ft Road', 'Koramangala 4th Block', 'Kempegowda Airport Hub'],
    coords: { lat: 12.9716, lng: 77.5946 },
    mapPos: { x: 42, y: 74 },
    tagline: 'Silicon Valley weekend getaways & coffee estates',
    bikesCount: 45,
    hours: '7:00 AM - 10:00 PM',
    scenicRoute: 'Nandi Hills Sunrise & Kanakapura Countryside',
    icon: 'fa-location-dot',
    popularBadge: 'Top Pick'
  },
  {
    id: 'goa',
    name: 'Goa',
    hub: 'Calangute Main Circle & Dabolim Airport Hub',
    subHubs: ['Calangute Main Circle', 'Panjim Bus Terminal', 'Dabolim Airport Hub'],
    coords: { lat: 15.2993, lng: 74.124 },
    mapPos: { x: 31, y: 66 },
    tagline: 'Coastal curves, palm-lined highways & beach sunsets',
    bikesCount: 60,
    hours: '6:30 AM - 11:30 PM',
    scenicRoute: 'North to South Coastal Highway & Chorla Ghats',
    icon: 'fa-umbrella-beach',
    popularBadge: 'Bestseller'
  },
  {
    id: 'delhi',
    name: 'New Delhi',
    hub: 'Connaught Place Inner Circle & Aerocity',
    subHubs: ['Connaught Place Inner Circle', 'Aerocity Metro Gate 2', 'Hauz Khas Village'],
    coords: { lat: 28.6139, lng: 77.209 },
    mapPos: { x: 41, y: 29 },
    tagline: 'Heritage monuments, broad boulevards & expressways',
    bikesCount: 38,
    hours: '8:00 AM - 9:00 PM',
    scenicRoute: 'Yamuna Expressway to Agra & Murthal Night Ride',
    icon: 'fa-landmark'
  },
  {
    id: 'mumbai',
    name: 'Mumbai',
    hub: 'Andheri West Link Road & Bandra Reclamation',
    subHubs: ['Andheri West Link Road', 'Bandra Reclamation', 'Colaba Causeway Hub'],
    coords: { lat: 19.076, lng: 72.8777 },
    mapPos: { x: 29, y: 55 },
    tagline: 'Sea Link breezes, marine curves & Western Ghats',
    bikesCount: 40,
    hours: '7:30 AM - 10:00 PM',
    scenicRoute: 'Mumbai-Lonavala Old Highway & Marine Drive Night Run',
    icon: 'fa-city'
  },
  {
    id: 'leh',
    name: 'Leh-Ladakh',
    hub: 'Main Bazaar Hub & Leh Airport Road',
    subHubs: ['Leh Main Bazaar', 'Kushok Bakula Airport Rd', 'Choglamsar Base'],
    coords: { lat: 34.1526, lng: 77.5771 },
    mapPos: { x: 42, y: 14 },
    tagline: 'High altitude passes & Himalayan rugged trails',
    bikesCount: 30,
    hours: '6:00 AM - 8:00 PM',
    scenicRoute: 'Khardung La Pass, Nubra Valley & Pangong Tso Lake',
    icon: 'fa-mountain-sun',
    popularBadge: 'Adventure Hub'
  }
];

export const HOME_CITY_CARDS = [
  { id: '', name: 'All Cities', sub: 'Explore 25+ pan-India hubs', icon: 'fa-earth-asia', isAll: true },
  { id: 'bengaluru', name: 'Bengaluru', sub: 'Indiranagar pickup hub', icon: 'fa-location-dot' },
  { id: 'goa', name: 'Goa', sub: 'Calangute pickup hub', icon: 'fa-location-dot' },
  { id: 'delhi', name: 'New Delhi', sub: 'Connaught Place pickup hub', icon: 'fa-location-dot' },
  { id: 'mumbai', name: 'Mumbai', sub: 'Andheri pickup hub', icon: 'fa-location-dot' },
  { id: 'leh', name: 'Leh Ladakh', sub: 'Mountain route pickup hub', icon: 'fa-mountain-sun' },
  { id: null, name: 'Manali', sub: 'Old Manali pickup hub', icon: 'fa-umbrella-beach' },
  { id: null, name: 'Rishikesh', sub: 'Laxman Jhula pickup hub', icon: 'fa-mountain-sun' },
  { id: null, name: 'Jaipur', sub: 'MI Road pickup hub', icon: 'fa-landmark' },
  { id: null, name: 'Pondicherry', sub: 'White Town pickup hub', icon: 'fa-water' },
  { id: null, name: 'Hyderabad', sub: 'Banjara Hills pickup hub', icon: 'fa-tree-city' }
];

export const BIKES_DATA = [
  {
    id: 're-classic-350',
    name: 'Royal Enfield Classic 350',
    category: 'cruiser',
    fuelType: 'Petrol',
    cc: '349 cc',
    mileage: '35 km/l',
    mileageNum: 35,
    power: '20.2 bhp @ 6100 rpm',
    torque: '27 Nm @ 4000 rpm',
    topSpeed: '115 km/h',
    transmission: 'Manual',
    price: 899,
    rating: 4.8,
    reviews: 1240,
    tag: 'Most Popular Cruiser',
    badge: 'Best Seller',
    available: true,
    image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT_c7QqnoEzld0TkF3PDAV7kJWrRSUQ1lUk68aPV5jnGw&s=10',
    gallery: [
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT_c7QqnoEzld0TkF3PDAV7kJWrRSUQ1lUk68aPV5jnGw&s=10',
      'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?q=80&w=900',
      'https://images.unsplash.com/photo-1558980664-2506fca6bfc2?q=80&w=900'
    ],
    cities: ['bengaluru', 'goa', 'delhi', 'mumbai', 'leh']
  },
  {
    id: 'ktm-duke-390',
    name: 'KTM Duke 390',
    category: 'sports',
    fuelType: 'Petrol',
    cc: '373 cc',
    mileage: '28 km/l',
    mileageNum: 28,
    power: '43.5 bhp @ 9000 rpm',
    torque: '37 Nm @ 7000 rpm',
    topSpeed: '167 km/h',
    transmission: 'Manual',
    price: 1299,
    rating: 4.9,
    reviews: 890,
    tag: 'Sports Performance',
    badge: 'Popular',
    available: true,
    image: 'https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?q=80&w=800',
    gallery: [
      'https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?q=80&w=800',
      'https://images.unsplash.com/photo-1609630875171-b1321377ee65?q=80&w=900',
      'https://images.unsplash.com/photo-1558981806-ec527fa84c39?q=80&w=900'
    ],
    cities: ['bengaluru', 'delhi', 'mumbai', 'goa']
  },
  {
    id: 'yamaha-r15-v4',
    name: 'Yamaha YZF R15 V4',
    category: 'sports',
    fuelType: 'Petrol',
    cc: '155 cc',
    mileage: '45 km/l',
    mileageNum: 45,
    power: '18.4 bhp @ 10000 rpm',
    torque: '14.2 Nm @ 7500 rpm',
    topSpeed: '140 km/h',
    transmission: 'Manual',
    price: 749,
    rating: 4.7,
    reviews: 630,
    tag: 'Track-Ready',
    badge: 'Popular',
    available: true,
    image: 'https://images.unsplash.com/photo-1609630875171-b1321377ee65?q=80&w=800',
    gallery: [
      'https://images.unsplash.com/photo-1609630875171-b1321377ee65?q=80&w=800',
      'https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?q=80&w=800',
      'https://images.unsplash.com/photo-1558981806-ec527fa84c39?q=80&w=900'
    ],
    cities: ['bengaluru', 'delhi', 'mumbai', 'goa', 'leh']
  },
  {
    id: 'ather-450x',
    name: 'Ather 450X Gen 3',
    category: 'electric',
    fuelType: 'Electric',
    cc: '105 km Range',
    mileage: '105 km/charge',
    mileageNum: 999,
    power: '6.4 kW Peak',
    torque: '26 Nm Instant',
    topSpeed: '90 km/h',
    transmission: 'Automatic',
    price: 499,
    rating: 4.6,
    reviews: 520,
    tag: '100% Electric',
    badge: 'New Arrival',
    available: true,
    image: 'https://images.unsplash.com/photo-1591637333184-19aa84b3e01f?q=80&w=800',
    gallery: [
      'https://images.unsplash.com/photo-1591637333184-19aa84b3e01f?q=80&w=800',
      'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?q=80&w=900',
      'https://images.unsplash.com/photo-1609630875171-b1321377ee65?q=80&w=800'
    ],
    cities: ['bengaluru', 'delhi', 'mumbai', 'goa']
  },
  {
    id: 'honda-activa-6g',
    name: 'Honda Activa 6G',
    category: 'commuter',
    fuelType: 'Petrol',
    cc: '109 cc',
    mileage: '55 km/l',
    mileageNum: 55,
    power: '7.8 bhp @ 8000 rpm',
    torque: '8.8 Nm @ 5500 rpm',
    topSpeed: '85 km/h',
    transmission: 'Automatic',
    price: 399,
    rating: 4.5,
    reviews: 1850,
    tag: 'Easy Commuter',
    badge: 'Budget Friendly',
    available: true,
    image: 'https://motoshare.in/storage/vechile_image/vechile_image1724709543.webp',
    gallery: [
      'https://motoshare.in/storage/vechile_image/vechile_image1724709543.webp',
      'https://images.unsplash.com/photo-1591637333184-19aa84b3e01f?q=80&w=800',
      'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?q=80&w=900'
    ],
    cities: ['bengaluru', 'goa', 'delhi', 'mumbai', 'leh']
  },
  {
    id: 're-himalayan-450',
    name: 'Royal Enfield Himalayan 450',
    category: 'adventure',
    fuelType: 'Petrol',
    cc: '452 cc',
    mileage: '28 km/l',
    mileageNum: 28,
    power: '40.0 bhp @ 8000 rpm',
    torque: '40 Nm @ 5500 rpm',
    topSpeed: '150 km/h',
    transmission: 'Manual',
    price: 1499,
    rating: 4.9,
    reviews: 1420,
    tag: 'Adventure Ready',
    badge: 'Best Seller',
    available: true,
    image: 'https://images.unsplash.com/photo-1558980664-2506fca6bfc2?q=80&w=800',
    gallery: [
      'https://images.unsplash.com/photo-1558980664-2506fca6bfc2?q=80&w=800',
      'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?q=80&w=900',
      'https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?q=80&w=800'
    ],
    cities: ['bengaluru', 'goa', 'delhi', 'mumbai', 'leh']
  },
  {
    id: 'tvs-apache-200',
    name: 'TVS Apache RTR 200 4V',
    category: 'sports',
    fuelType: 'Petrol',
    cc: '197 cc',
    mileage: '38 km/l',
    mileageNum: 38,
    power: '20.8 bhp @ 9000 rpm',
    torque: '17.25 Nm @ 7250 rpm',
    topSpeed: '127 km/h',
    transmission: 'Manual',
    price: 699,
    rating: 4.6,
    reviews: 410,
    tag: 'Street Fighter',
    badge: 'Budget Friendly',
    available: true,
    image: 'https://www.rentrip.in/uploads/products/bike/500x350/593184IMG_1550570328.webp',
    gallery: [
      'https://www.rentrip.in/uploads/products/bike/500x350/593184IMG_1550570328.webp',
      'https://images.unsplash.com/photo-1609630875171-b1321377ee65?q=80&w=800',
      'https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?q=80&w=800'
    ],
    cities: ['bengaluru', 'delhi', 'mumbai']
  },
  {
    id: 'pulsar-ns200',
    name: 'Bajaj Pulsar NS200',
    category: 'sports',
    fuelType: 'Petrol',
    cc: '199 cc',
    mileage: '35 km/l',
    mileageNum: 35,
    power: '24.5 bhp @ 9750 rpm',
    torque: '18.7 Nm @ 8000 rpm',
    topSpeed: '136 km/h',
    transmission: 'Manual',
    price: 649,
    rating: 4.5,
    reviews: 580,
    tag: 'City Cruiser',
    badge: 'Budget Friendly',
    available: true,
    image: 'https://www.rentrip.in/uploads/products/bike/500x350/593184IMG_1598686806.webp',
    gallery: [
      'https://www.rentrip.in/uploads/products/bike/500x350/593184IMG_1598686806.webp',
      'https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?q=80&w=800',
      'https://images.unsplash.com/photo-1609630875171-b1321377ee65?q=80&w=800'
    ],
    cities: ['bengaluru', 'delhi', 'mumbai', 'goa']
  },
  {
    id: 'honda-cb350-rs',
    name: 'Honda CB350 RS',
    category: 'cruiser',
    fuelType: 'Petrol',
    cc: '348 cc',
    mileage: '36 km/l',
    mileageNum: 36,
    power: '20.8 bhp @ 5500 rpm',
    torque: '30 Nm @ 3000 rpm',
    topSpeed: '125 km/h',
    transmission: 'Manual',
    price: 799,
    rating: 4.8,
    reviews: 730,
    tag: 'Weekend Escape',
    badge: 'New Arrival',
    available: true,
    image: 'https://www.rentrip.in/uploads/products/bike/500x350/593184IMG_1659702505.webp',
    gallery: [
      'https://www.rentrip.in/uploads/products/bike/500x350/593184IMG_1659702505.webp',
      'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?q=80&w=900',
      'https://images.unsplash.com/photo-1558980664-2506fca6bfc2?q=80&w=800'
    ],
    cities: ['bengaluru', 'goa', 'delhi', 'mumbai']
  }
];

export const DEALS_DATA = [
  {
    code: 'WEEKEND20',
    title: '20% OFF on Weekend Trips',
    desc: 'Rent any cruiser or sports bike for 2 or more days and receive a flat 20% discount.',
    discountPercent: 20,
    minDays: 2,
    category: 'discounts',
    icon: 'fa-percent',
    color: 'linear-gradient(135deg, #2563eb, #7c3aed)'
  },
  {
    code: 'ZERODEP',
    title: 'Zero Deposit on EV Scooters',
    desc: 'Book an Ather EV scooter with instant digital Aadhaar KYC and save ₹150 flat on rental fees.',
    fixedDiscount: 150,
    category: 'ev',
    icon: 'fa-leaf',
    color: 'linear-gradient(135deg, #047857, #10b981)'
  },
  {
    code: 'LONGRIDE15',
    title: 'Long Ride Rewards',
    desc: 'Save 15% when you book any touring bike for 5 days or longer across all Indian hubs.',
    discountPercent: 15,
    minDays: 5,
    category: 'long-ride',
    icon: 'fa-road',
    color: 'linear-gradient(135deg, #ea580c, #f59e0b)'
  },
  {
    code: 'RIDEFRIEND',
    title: 'Refer a Rider Bonus',
    desc: 'Use referral code to get ₹300 off your booking when reserving rides over ₹1,500.',
    fixedDiscount: 300,
    category: 'referral',
    icon: 'fa-user-group',
    color: 'linear-gradient(135deg, #be123c, #f43f5e)'
  },
  {
    code: 'EARLYBIRD10',
    title: 'Early Bird Booking',
    desc: 'Book your ride at least 7 days ahead and enjoy an automatic 10% advance savings.',
    discountPercent: 10,
    category: 'discounts',
    icon: 'fa-calendar-days',
    color: 'linear-gradient(135deg, #4338ca, #6366f1)'
  },
  {
    code: 'FIRSTRIDE',
    title: 'First Ride Bonus',
    desc: 'New to Rydo? Enjoy ₹250 flat instant savings on your first self-drive motorcycle reservation.',
    fixedDiscount: 250,
    category: 'discounts',
    icon: 'fa-star',
    color: 'linear-gradient(135deg, #7c2d12, #c2410c)'
  }
];

export const HOME_OFFERS_DATA = [
  { code: 'WEEKEND20', title: '20% OFF on Weekend Trips', desc: 'Rent any cruiser bike for more than two days and save 20%.', icon: 'fa-percent', gradient: null },
  { code: 'ZERODEP', title: 'Zero Deposit on EV Scooters', desc: 'Book an Ather EV scooter with instant digital verification.', icon: 'fa-leaf', gradient: 'linear-gradient(135deg, #047857, #10b981)' },
  { code: 'LONGRIDE15', title: 'Long Ride Rewards', desc: 'Save 15% when you book a bike for five days or longer.', icon: 'fa-road', gradient: 'linear-gradient(135deg, #ea580c, #f59e0b)' },
  { code: 'RIDEFRIEND', title: 'Refer a Rider', desc: 'Invite a friend and both of you receive ₹300 off your next ride.', icon: 'fa-user-group', gradient: 'linear-gradient(135deg, #be123c, #f43f5e)' },
  { code: 'EARLYBIRD10', title: 'Early Bird Booking', desc: 'Book seven days ahead and unlock an extra 10% off your rental.', icon: 'fa-calendar-days', gradient: 'linear-gradient(135deg, #4338ca, #6366f1)' },
  { code: 'MONSOONRIDE', title: 'Monsoon Rider Pack', desc: 'Get a complimentary rain cover and riding gloves with every booking.', icon: 'fa-helmet-safety', gradient: 'linear-gradient(135deg, #0f766e, #14b8a6)' },
  { code: 'FIRSTRIDE', title: 'First Ride Bonus', desc: 'New to Rydo? Get ₹250 off your first bike rental with a quick signup.', icon: 'fa-star', gradient: 'linear-gradient(135deg, #7c2d12, #c2410c)' },
  { code: 'MIDWEEK12', title: 'Midweek Miles', desc: 'Enjoy 12% off on Tuesday to Thursday bookings across all locations.', icon: 'fa-sun', gradient: 'linear-gradient(135deg, #0369a1, #0ea5e9)' },
  { code: 'GROUP500', title: 'Group Getaway', desc: 'Book three or more bikes together and save ₹500 on your group trip.', icon: 'fa-people-group', gradient: 'linear-gradient(135deg, #86198f, #c026d3)' },
  { code: 'UPGRADE24', title: 'Premium Bike Upgrade', desc: 'Upgrade to a premium cruiser for the price of a standard bike for one day.', icon: 'fa-gauge-high', gradient: 'linear-gradient(135deg, #334155, #64748b)' }
];

export const INITIAL_REVIEWS = [
  {
    id: 1,
    name: 'Arjun Verma',
    city: 'Bengaluru',
    bike: 'Royal Enfield Classic 350',
    rating: 5,
    date: 'October 2026',
    comment: 'Rented for a weekend ride to Nandi Hills. Zero security deposit made the booking effortless. Vehicle was spotless and properly serviced!'
  },
  {
    id: 2,
    name: 'Pooja Nair',
    city: 'Goa',
    bike: 'Ather 450X Gen 3',
    rating: 5,
    date: 'October 2026',
    comment: 'Rode the Ather across North Goa beaches. Free ISI helmets and instant Aadhaar KYC took literally 2 minutes at Calangute hub.'
  },
  {
    id: 3,
    name: 'Rohan Sharma',
    city: 'Leh-Ladakh',
    bike: 'Royal Enfield Himalayan 450',
    rating: 5,
    date: 'September 2026',
    comment: 'Conquered Khardung La Pass on the Himalayan 450. Zero breakdowns, strong low-end torque, and 24/7 roadside assistance gave us ultimate peace of mind.'
  },
  {
    id: 4,
    name: 'Karthik Rao',
    city: 'Mumbai',
    bike: 'KTM Duke 390',
    rating: 4,
    date: 'October 2026',
    comment: 'Insane power for the Western Ghats run to Lonavala! Smooth key handover at Andheri hub, great customer support.'
  }
];

export const STATIONS_DATA = [
  {
    id: 'bengaluru',
    name: 'Bengaluru',
    icon: 'fa-location-dot',
    hubName: 'Indiranagar Hub — 100ft Road',
    address: '14, Defence Colony Main Rd, Indiranagar, Bengaluru 560038',
    coords: '12.9784° N, 77.6408° E',
    phone: '+91 98450 12345',
    status: 'Fully Operational',
    bikes: 45,
    available: 32,
    weatherIcon: 'fa-cloud-sun',
    weatherLabel: '26°C Partly Cloudy',
    openHours: '7:00 AM – 10:00 PM',
    avgRating: 4.9,
    scenic: 'Nandi Hills Sunrise & Kanakapura Countryside',
    categories: { cruiser: 12, sports: 10, adventure: 8, electric: 7, commuter: 8 }
  },
  {
    id: 'goa',
    name: 'Goa',
    icon: 'fa-umbrella-beach',
    hubName: 'Calangute Circle Hub & Dabolim Airport Hub',
    address: 'Holiday Street, Calangute, North Goa 403516',
    coords: '15.5440° N, 73.7521° E',
    phone: '+91 98220 67890',
    status: 'Fully Operational',
    bikes: 60,
    available: 48,
    weatherIcon: 'fa-sun',
    weatherLabel: '30°C Sunny',
    openHours: '6:30 AM – 11:30 PM',
    avgRating: 4.8,
    scenic: 'North-South Coastal Highway & Chorla Ghats',
    categories: { cruiser: 18, sports: 14, adventure: 10, electric: 9, commuter: 9 }
  },
  {
    id: 'delhi',
    name: 'New Delhi',
    icon: 'fa-landmark',
    hubName: 'Connaught Place Inner Circle & Aerocity',
    address: 'N-17, Connaught Place, New Delhi 110001',
    coords: '28.6315° N, 77.2167° E',
    phone: '+91 99100 34567',
    status: 'Fully Operational',
    bikes: 38,
    available: 24,
    weatherIcon: 'fa-smog',
    weatherLabel: '22°C Hazy',
    openHours: '8:00 AM – 9:00 PM',
    avgRating: 4.7,
    scenic: 'Yamuna Expressway to Agra & Murthal Night Ride',
    categories: { cruiser: 10, sports: 8, adventure: 6, electric: 8, commuter: 6 }
  },
  {
    id: 'mumbai',
    name: 'Mumbai',
    icon: 'fa-city',
    hubName: 'Andheri West Link Road & Bandra Reclamation',
    address: '52 Versova Link Road, Andheri West, Mumbai 400058',
    coords: '19.1196° N, 72.8468° E',
    phone: '+91 98200 11223',
    status: 'Fully Operational',
    bikes: 40,
    available: 28,
    weatherIcon: 'fa-cloud-rain',
    weatherLabel: '28°C Humid',
    openHours: '7:30 AM – 10:00 PM',
    avgRating: 4.7,
    scenic: 'Mumbai-Lonavala Old Highway & Marine Drive Night Run',
    categories: { cruiser: 12, sports: 8, adventure: 6, electric: 10, commuter: 4 }
  },
  {
    id: 'leh',
    name: 'Leh-Ladakh',
    icon: 'fa-mountain-sun',
    hubName: 'Main Bazaar Hub & Leh Airport Road',
    address: 'Fort Road, Leh, Ladakh 194101',
    coords: '34.1526° N, 77.5771° E',
    phone: '+91 94190 55678',
    status: 'Seasonal (Apr–Oct)',
    bikes: 30,
    available: 22,
    weatherIcon: 'fa-temperature-low',
    weatherLabel: '8°C Clear & Cold',
    openHours: '6:00 AM – 8:00 PM',
    avgRating: 4.9,
    scenic: 'Khardung La Pass, Nubra Valley & Pangong Lake',
    categories: { cruiser: 8, sports: 4, adventure: 14, electric: 0, commuter: 4 }
  }
];

export const COCKPIT_BIKES = [
  { id: 're-classic-350', name: 'RE Classic 350', maxRpm: 6500, topSpeed: 115, power: '20.2 bhp', torque: '27 Nm', cc: '349 cc' },
  { id: 'himalayan-450', name: 'Himalayan 450', maxRpm: 8500, topSpeed: 148, power: '40.2 bhp', torque: '40 Nm', cc: '452 cc' },
  { id: 'duke-390', name: 'KTM Duke 390', maxRpm: 10000, topSpeed: 167, power: '43.5 bhp', torque: '37 Nm', cc: '373 cc' },
  { id: 'cbr650r', name: 'Honda CBR650R', maxRpm: 11000, topSpeed: 210, power: '86 bhp', torque: '63 Nm', cc: '648 cc' }
];

export const MATCH_DESCRIPTIONS = {
  're-classic-350': 'The perfect companion for scenic weekend getaways and relaxed cruising. Timeless styling meets low-stress riding.',
  'honda-cb350-rs': 'Refined, torquey, and supremely comfortable. Great for both city runs and countryside escapes.',
  're-himalayan-450': "Built for the roads less taken. Whether it's Ladakh or Coorg, the Himalayan dominates every terrain.",
  'ktm-duke-390': 'Aggressive, precise, and electrifying. The Duke 390 is engineered for riders who demand performance.',
  'ather-450x': "India's smartest EV scooter. Zero emissions, zero deposit, instant torque for smart city commuting.",
  'honda-activa-6g': 'Reliable, fuel-efficient, and universally trusted for hassle-free daily commuting across Indian cities.',
  'tvs-apache-200': 'The street fighter built for city warriors. Responsive, fun, and perfectly sized for urban roads.',
  'pulsar-ns200': 'Naked aggression with refined power delivery. The NS200 is a statement for the modern Indian rider.'
};

export const TICKER_EVENTS = [
  { city: 'Goa', bike: 'Royal Enfield Classic 350', rider: 'Arjun S.', ago: 'Just now' },
  { city: 'Bengaluru', bike: 'KTM Duke 390', rider: 'Priya M.', ago: '2 min ago' },
  { city: 'Leh-Ladakh', bike: 'RE Himalayan 450', rider: 'Rahul K.', ago: '4 min ago' },
  { city: 'Mumbai', bike: 'Ather 450X EV', rider: 'Sneha D.', ago: '6 min ago' },
  { city: 'Jaipur', bike: 'Honda CB350 RS', rider: 'Vikram P.', ago: '8 min ago' },
  { city: 'Manali', bike: 'TVS Apache RTR', rider: 'Ananya R.', ago: '11 min ago' },
  { city: 'Rishikesh', bike: 'Bajaj Pulsar NS200', rider: 'Dev T.', ago: '14 min ago' },
  { city: 'Delhi', bike: 'Yamaha YZF R15 V4', rider: 'Meera G.', ago: '16 min ago' }
];

export const EXPEDITION_ROUTES = [
  {
    id: 'manali-leh',
    title: 'Manali to Leh-Ladakh Highway',
    tagline: 'The Ultimate Himalayan High-Altitude Odyssey',
    distance: '428 km',
    duration: '2-3 Days',
    maxAltitude: '5,359 m (Khardung La)',
    difficulty: 'Challenging',
    difficultyColor: '#ef4444',
    bestSeason: 'June to September',
    recommendedBikeId: 're-himalayan-450',
    recommendedBikeName: 'Royal Enfield Himalayan 450',
    terrain: 'Mountain passes, glacial river crossings, gravel & tarmac switchbacks',
    elevationPoints: [
      { km: 0, alt: 2050, label: 'Manali' },
      { km: 52, alt: 3978, label: 'Rohtang Pass' },
      { km: 115, alt: 3080, label: 'Keylong' },
      { km: 190, alt: 4890, label: 'Baralacha La' },
      { km: 260, alt: 4200, label: 'Sarchu (Camp)' },
      { km: 366, alt: 5328, label: 'Tanglang La' },
      { km: 428, alt: 3500, label: 'Leh City' }
    ],
    waypoints: [
      { name: 'Solang & Atal Tunnel', type: 'Scenic Gateway', icon: 'fa-archway', desc: 'Gateway to Lahaul valley via 9.02 km engineering marvel' },
      { name: 'Tandi Bunk', type: 'Crucial Fuel Stop', icon: 'fa-gas-pump', desc: 'Last official petrol station before 365 km stretch to Karu' },
      { name: 'Baralacha La Pass', type: 'Mountain Pass', icon: 'fa-mountain', desc: '4,890 m altitude with Suraj Tal glacial lake view' },
      { name: 'Gata Loops', type: '21 Hairpin Bends', icon: 'fa-road', desc: 'Iconic zigzag climb elevating from 4,190m to 4,660m' },
      { name: 'Rydo Leh Hub (Main Bazaar)', type: 'Rydo Base Station', icon: 'fa-location-dot', desc: 'Vehicle check, oxygen support & complimentary chain lubing' }
    ],
    packList: ['Warm thermal base layers', 'Waterproof riding gloves', 'Tire puncture repair kit', 'Portable 12V air inflator', 'Diamox (AMS medicine)', 'Offline GPS map data']
  },
  {
    id: 'mumbai-goa',
    title: 'Mumbai to Goa Coastal Expressway (NH-66)',
    tagline: 'Sea Breezes, Ghat Curves & Golden Beaches',
    distance: '585 km',
    duration: '1-2 Days',
    maxAltitude: '640 m (Kashedi Ghat)',
    difficulty: 'Moderate',
    difficultyColor: '#f59e0b',
    bestSeason: 'October to March',
    recommendedBikeId: 're-classic-350',
    recommendedBikeName: 'Royal Enfield Classic 350',
    terrain: 'Four-lane smooth tarmac, coastal ghat switchbacks, riverside bridges',
    elevationPoints: [
      { km: 0, alt: 10, label: 'Mumbai' },
      { km: 120, alt: 240, label: 'Kolad' },
      { km: 210, alt: 640, label: 'Kashedi Ghat' },
      { km: 330, alt: 80, label: 'Chiplun' },
      { km: 450, alt: 120, label: 'Ratnagiri' },
      { km: 585, alt: 5, label: 'Calangute, Goa' }
    ],
    waypoints: [
      { name: 'Panvel Interchange', type: 'Start Junction', icon: 'fa-flag', desc: 'Kickoff onto the scenic 4-lane NH-66 Konkan corridor' },
      { name: 'Kolad Riverbank', type: 'Rest Stop', icon: 'fa-water', desc: 'Kundalika river rapids & authentic Konkani breakfast' },
      { name: 'Kashedi Ghat Viewpoint', type: 'Scenic Curve', icon: 'fa-camera', desc: 'Panoramic valley views with misty mountain curves' },
      { name: 'Ratnagiri Hub', type: 'Midway Fuel & Food', icon: 'fa-utensils', desc: 'Alphonso orchards, fresh seafood & Rydo partner bunk' },
      { name: 'Rydo Goa Calangute Hub', type: 'Rydo Destination', icon: 'fa-umbrella-beach', desc: 'Drop off or extend your booking right near the beach' }
    ],
    packList: ['UV protection sunglasses', 'Breathable mesh riding jacket', 'Rain poncho', 'Hydration bladder (2L)', 'GoPro action camera mount']
  },
  {
    id: 'bengaluru-ooty',
    title: 'Bengaluru to Ooty via Masinagudi 36 Hairpin Bends',
    tagline: 'Tea Estates, Tiger Reserves & Steep Hairpin Thrills',
    distance: '275 km',
    duration: '1 Day',
    maxAltitude: '2,240 m (Dodabetta Peak)',
    difficulty: 'Moderate - High',
    difficultyColor: '#f59e0b',
    bestSeason: 'Year Round (Best Sep - Feb)',
    recommendedBikeId: 'ktm-duke-390',
    recommendedBikeName: 'KTM Duke 390',
    terrain: 'Expressway to Mysuru, Bandipur forest corridor, steep 36 hairpin climb',
    elevationPoints: [
      { km: 0, alt: 920, label: 'Bengaluru' },
      { km: 140, alt: 760, label: 'Mysuru' },
      { km: 220, alt: 880, label: 'Bandipur' },
      { km: 245, alt: 1100, label: 'Masinagudi' },
      { km: 260, alt: 2000, label: '36 Hairpins' },
      { km: 275, alt: 2240, label: 'Ooty Town' }
    ],
    waypoints: [
      { name: 'Bengaluru-Mysuru Expressway', type: 'Cruising Run', icon: 'fa-gauge-high', desc: 'High-speed smooth tarmac through Ramanagara hills' },
      { name: 'Bandipur Tiger Reserve Gate', type: 'Wildlife Trail', icon: 'fa-paw', desc: 'Strict 30 km/h speed limit corridor with wild elephant sightings' },
      { name: 'Masinagudi Checkpoint', type: 'Inspection', icon: 'fa-clipboard-check', desc: 'Brake pad and cooling check before the steep ascent' },
      { name: 'Hairpin Bend #1 to #36', type: 'Steep Adrenaline', icon: 'fa-arrows-split-up-and-left', desc: 'First-gear steep incline climbing 1,200m in just 15 km' },
      { name: 'Charring Cross, Ooty', type: 'Destination Hub', icon: 'fa-mug-hot', desc: 'Cool eucalyptus breezes, homemade chocolates & hot tea' }
    ],
    packList: ['Warm jacket & windbreaker', 'Clear visor for evening mist', 'Brake fluid check kit', 'Power bank', 'First-aid kit']
  },
  {
    id: 'delhi-agra-jaipur',
    title: 'Delhi to Jaipur & Agra Golden Triangle Tour',
    tagline: 'Imperial Heritage, Palaces & High-Speed Expressways',
    distance: '480 km',
    duration: '2 Days',
    maxAltitude: '430 m (Amer Fort)',
    difficulty: 'Easy - Moderate',
    difficultyColor: '#10b981',
    bestSeason: 'October to March',
    recommendedBikeId: 'honda-cb350-rs',
    recommendedBikeName: 'Honda CB350 RS',
    terrain: 'Yamuna & Delhi-Mumbai Expressways, smooth highway asphalt, heritage towns',
    elevationPoints: [
      { km: 0, alt: 215, label: 'Delhi CP' },
      { km: 180, alt: 170, label: 'Agra Taj' },
      { km: 280, alt: 230, label: 'Bharatpur' },
      { km: 410, alt: 360, label: 'Dausa' },
      { km: 480, alt: 430, label: 'Jaipur' }
    ],
    waypoints: [
      { name: 'Connaught Place Hub', type: 'Departure Station', icon: 'fa-landmark', desc: 'Start early morning from Rydo Central Delhi pickup station' },
      { name: 'Yamuna Expressway Mile 90', type: 'Expressway Cruising', icon: 'fa-road', desc: '6-lane world-class highway with wide shoulders and food plazas' },
      { name: 'Taj Mahal East Gate', type: 'World Wonder Heritage', icon: 'fa-monument', desc: 'Marvel at white marble before continuing westward' },
      { name: 'Fatehpur Sikri', type: 'Mughal Architecture', icon: 'fa-archway', desc: 'Buland Darwaza photo stop & local spiced kachoris' },
      { name: 'Hawa Mahal & MI Road Hub', type: 'Pink City Arrival', icon: 'fa-gem', desc: 'Park and drop off bike or start your Rajasthan road tour' }
    ],
    packList: ['Balaclava / dust buff', 'Hydration pack with electrolytes', 'Anti-fog visor spray', 'Bungee tie-down straps', 'Toll FASTag (included on bike)']
  }
];

export const LOYALTY_TIERS = [
  { name: 'Bronze Cruiser', minXp: 0, maxXp: 500, color: '#cd7f32', perk: 'Standard rental rates, 2 sanitized helmets included' },
  { name: 'Silver Explorer', minXp: 501, maxXp: 2000, color: '#94a3b8', perk: '5% discount on all bookings, free second helmet, priority support' },
  { name: 'Gold Nomad', minXp: 2001, maxXp: 5000, color: '#f59e0b', perk: '10% discount, zero cancellation fee, complimentary touring jacket' },
  { name: 'Diamond Master', minXp: 5001, maxXp: 10000, color: '#06b6d4', perk: '20% lifetime discount, zero deposit guaranteed, personal ride concierge' }
];

export const ACHIEVEMENT_BADGES = [
  { id: 'first-ride', title: 'First Spark', desc: 'Completed your first Rydo bike rental', icon: 'fa-bolt', unlocked: true },
  { id: 'ghats-carver', title: 'Ghats Carver', desc: 'Navigated 36 hairpin curves in Western Ghats', icon: 'fa-mountain-sun', unlocked: true },
  { id: 'night-owl', title: 'Midnight Marauder', desc: 'Completed a verified midnight city ride', icon: 'fa-moon', unlocked: true },
  { id: 'leh-hero', title: 'Ladakh Conqueror', desc: 'Rented across high altitude passes above 4,000m', icon: 'fa-award', unlocked: false },
  { id: 'ev-pioneer', title: 'Zero Emission Pioneer', desc: 'Rode 100+ km on an Ather EV scooter', icon: 'fa-leaf', unlocked: false },
  { id: 'iron-butt', title: 'Iron Saddle', desc: 'Completed 5+ days continuous long-distance rental', icon: 'fa-shield-halved', unlocked: false }
];

export const REWARDS_VOUCHERS = [
  { code: 'FUELFREE100', title: '₹100 Free Fuel Credit', costXp: 300, desc: 'Reimbursable fuel voucher valid on any rental above 2 days' },
  { code: 'JACKETFREE', title: 'Free Touring Armor Jacket', costXp: 450, desc: 'Waive off the ₹150/day riding gear addon fee' },
  { code: 'WEEKEND20', title: 'Flat 20% Weekend Trip Coupon', costXp: 600, desc: 'Get 20% off on all cruiser & sports bike rentals' },
  { code: 'UPGRADEVIP', title: 'Superbike Free Class Upgrade', costXp: 900, desc: 'Upgrade commuter booking to 350cc cruiser for free' }
];

export const FAQS_DATA = [
  {
    category: 'booking',
    q: 'How does self-drive bike rental work with Rydo?',
    a: 'Simply choose your pickup city and bike from our catalog, select dates, and confirm reservation. Bring your original Driving License and Aadhaar to the hub for a 60-second key handover!'
  },
  {
    category: 'deposit',
    q: 'Is there a security deposit on motorcycle rentals?',
    a: 'Zero security deposit applies to all verified riders! Complete digital KYC on our KYC Portal or upload Aadhaar at pickup to enjoy 100% zero deposit across all Indian hubs.'
  },
  {
    category: 'helmets',
    q: 'Are helmets and riding gear included?',
    a: 'Yes! Rydo provides 2 sanitized, ISI-certified helmets free with every rental. Touring jackets, riding gloves, and knee guards are available as optional add-ons.'
  },
  {
    category: 'breakdown',
    q: 'What happens if my bike breaks down or gets a puncture?',
    a: 'Our 24/7 Roadside Assistance network covers all major Indian highways, mountain passes, and cities. Open the Safety & SOS page to trigger the emergency beacon for mobile mechanic dispatch within 30 minutes.'
  },
  {
    category: 'cancellation',
    q: "What is Rydo's cancellation and refund policy?",
    a: 'We offer 100% full refund for cancellations made up to 6 hours before scheduled pickup time. Instant refund is credited to your original payment method.'
  },
  {
    category: 'permits',
    q: 'Can I take a rented motorcycle across state borders?',
    a: 'Yes! All Rydo fleet motorcycles come equipped with valid all-India commercial permits and road taxes paid. You can freely tour from Mumbai to Goa or Manali to Leh.'
  }
];
