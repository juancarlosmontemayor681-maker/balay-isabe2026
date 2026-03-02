// ─── Default Settings (used on first load / fallback) ───

export const DEFAULT_SETTINGS = {
  packages: [
    { id: 1, name: "Couple", guests: 2, price: 3500, emoji: "💑" },
    { id: 2, name: "Trio", guests: 3, price: 4500, emoji: "👫" },
    { id: 3, name: "Squad", guests: 5, price: 6000, emoji: "🤙" },
    { id: 4, name: "Dabarkads", guests: 10, price: 9000, emoji: "🎉" },
    { id: 5, name: "Family Dabarkads", guests: 16, price: 14000, emoji: "👨‍👩‍👧‍👦" },
  ],
  extra_guest_fee: 300,
  night_diff_percent: 20,
  admin_password: "balayisabel2024",
  contact_number: "09XX XXX XXXX",
  fb_page: "https://facebook.com/BalayIsabel",
  default_checkin_time: "2:00 PM",
  default_checkout_time: "12:00 PM",
  house_rules: [
    "No smoking inside the villa — designated smoking area available outdoors",
    "No pets allowed inside the property",
    "Quiet hours from 10:00 PM to 7:00 AM — please be respectful of neighbors",
    "No outside visitors without prior approval from the host",
    "Please keep the villa clean — cleaning fee may apply for excessive mess",
    "No illegal activities or substances on the premises",
    "Maximum capacity must be followed — extra guests require prior approval and additional fees",
    "Please conserve water and electricity during your stay",
    "Report any damages immediately — guests are responsible for any damage caused during their stay",
    "All trash must be properly disposed of before check-out"
  ],
  cancellation_policy: [
    "Full refund if cancelled at least 7 days before check-in",
    "50% refund if cancelled 3-6 days before check-in",
    "No refund for cancellations within 48 hours of check-in",
    "No-shows will not be refunded",
    "Rescheduling is allowed up to 3 days before check-in, subject to availability"
  ],
}

export const AMENITIES = [
  { icon: "🏊", name: "Private Pool", desc: "Cool off in our exclusive pool with ocean backdrop" },
  { icon: "🌊", name: "Ocean View", desc: "Wake up to stunning La Union coast views" },
  { icon: "🏖️", name: "Beach Access", desc: "Steps away from San Juan's surf beach" },
  { icon: "🌿", name: "Garden", desc: "Lush tropical garden with relaxation spots" },
  { icon: "🍳", name: "Full Kitchen", desc: "Fully equipped for home-cooked meals" },
  { icon: "📶", name: "WiFi & AC", desc: "Stay connected and cool" },
  { icon: "🔥", name: "BBQ Area", desc: "Grill nights under the stars" },
  { icon: "🚗", name: "Free Parking", desc: "Secure parking for your vehicle" },
]

export const SAMPLE_REVIEWS = [
  { name: "Maria C.", rating: 5, text: "Absolutely paradise! Our barkada had the best time ever!", date: "Feb 2025", av: "MC" },
  { name: "James R.", rating: 5, text: "Best villa in La Union. Super clean and the hosts were amazing.", date: "Jan 2025", av: "JR" },
  { name: "Anya D.", rating: 5, text: "Family of 12 — everyone loved it! Kids enjoyed the pool.", date: "Dec 2024", av: "AD" },
  { name: "Carlo M.", rating: 4, text: "Great chill spot. The BBQ area was a nice touch!", date: "Nov 2024", av: "CM" },
  { name: "Sophie L.", rating: 5, text: "Romantic getaway perfection. Ocean view was unforgettable.", date: "Oct 2024", av: "SL" },
]

export const GALLERY_IMAGES = [
  "https://images.unsplash.com/photo-1582268611958-ebfd161ef9cf?w=800&q=80",
  "https://images.unsplash.com/photo-1615571022219-eb45cf7faa36?w=800&q=80",
  "https://images.unsplash.com/photo-1506929562872-bb421503ef21?w=800&q=80",
  "https://images.unsplash.com/photo-1540541338287-41700c1d5c38?w=800&q=80",
  "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800&q=80",
  "https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=800&q=80",
]

export const TIME_OPTIONS = [
  "6:00 AM","7:00 AM","8:00 AM","9:00 AM","10:00 AM","11:00 AM",
  "12:00 PM","1:00 PM","2:00 PM","3:00 PM","4:00 PM","5:00 PM",
  "6:00 PM","7:00 PM","8:00 PM","9:00 PM","10:00 PM"
]

// ─── Colors ───
export const C = {
  sand: "#F5E6D0",
  dark: "#1B3A4B",
  dark2: "#2C3E50",
  teal: "#2E8B9A",
  tealLight: "#3BA5B5",
  gold: "#D4A04A",
  bg: "#FAF3EB",
  red: "#E8645A",
  green: "#27ae60",
}
