import { useState, useEffect, useRef } from 'react'
import { C, DEFAULT_SETTINGS, AMENITIES, SAMPLE_REVIEWS, GALLERY_IMAGES } from './defaults'
import { fmtDate, toISO } from './utils'
import { supabase, loadSettings, saveSettings as dbSaveSettings, loadBookings, createBooking, updateBookingStatus, loadBlockedDates, addBlockedDate as dbAddBlock, removeBlockedDate as dbRemoveBlock } from './supabase'
import BookingModal from './BookingModal'
import AdminPanel from './AdminPanel'

// ─── Stars ───
function Stars({ count }) { return <span style={{ letterSpacing: 2 }}>{"★".repeat(count)}{"☆".repeat(5 - count)}</span> }

// ─── Navbar with Hamburger ───
function Navbar({ onNav, onAdmin, onBook }) {
  const [sc, setSc] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    const h = () => setSc(window.scrollY > 50)
    window.addEventListener("scroll", h)
    return () => window.removeEventListener("scroll", h)
  }, [])

  const navClick = (s) => { onNav(s); setMenuOpen(false) }

  return (
    <nav style={{ position: "fixed", top: 0, left: 0, right: 0, zIndex: 1000, background: sc || menuOpen ? "rgba(27,58,75,0.97)" : "transparent", backdropFilter: sc || menuOpen ? "blur(12px)" : "none", transition: "all 0.4s", padding: sc ? "10px 0" : "18px 0" }}>
      <div style={{ maxWidth: 1200, margin: "0 auto", padding: "0 24px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer" }} onClick={() => navClick("Home")}>
          <span style={{ fontSize: 26 }}>🏠</span>
          <span style={{ fontFamily: "'Playfair Display',serif", fontSize: 20, fontWeight: 700, color: C.sand }}>Balay Isabel</span>
        </div>

        {/* Desktop nav */}
        <div className="bi-desktop-nav" style={{ display: "flex", gap: 6, alignItems: "center" }}>
          {["Gallery", "Packages", "Amenities", "Reviews", "Policies"].map(l => (
            <button key={l} onClick={() => navClick(l)} style={{ background: "transparent", border: "none", color: C.sand, padding: "7px 12px", borderRadius: 20, cursor: "pointer", fontSize: 13, fontWeight: 500 }}>{l}</button>
          ))}
          <button onClick={onBook} style={{ background: `linear-gradient(135deg,${C.teal},${C.tealLight})`, border: "none", color: "#fff", padding: "8px 20px", borderRadius: 20, cursor: "pointer", fontSize: 13, fontWeight: 600 }}>Book Now</button>
          <button onClick={onAdmin} style={{ background: "rgba(212,160,74,0.15)", border: "1px solid rgba(212,160,74,0.3)", color: C.gold, padding: "7px 12px", borderRadius: 20, cursor: "pointer", fontSize: 12 }}>⚙️</button>
        </div>

        {/* Hamburger button */}
        <button className="bi-hamburger" onClick={() => setMenuOpen(!menuOpen)} style={{
          display: "none", background: "transparent", border: "none", cursor: "pointer",
          flexDirection: "column", gap: 5, padding: 8
        }}>
          <span style={{ display: "block", width: 24, height: 2.5, background: C.sand, borderRadius: 2, transition: "all 0.3s", transform: menuOpen ? "rotate(45deg) translateY(7.5px)" : "none" }} />
          <span style={{ display: "block", width: 24, height: 2.5, background: C.sand, borderRadius: 2, transition: "all 0.3s", opacity: menuOpen ? 0 : 1 }} />
          <span style={{ display: "block", width: 24, height: 2.5, background: C.sand, borderRadius: 2, transition: "all 0.3s", transform: menuOpen ? "rotate(-45deg) translateY(-7.5px)" : "none" }} />
        </button>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="bi-mobile-menu" style={{
          padding: "16px 24px 24px", display: "flex", flexDirection: "column", gap: 4,
          borderTop: "1px solid rgba(245,230,208,0.1)", marginTop: 10
        }}>
          {["Gallery", "Packages", "Amenities", "Reviews", "Policies"].map(l => (
            <button key={l} onClick={() => navClick(l)} style={{ background: "transparent", border: "none", color: C.sand, padding: "12px 0", cursor: "pointer", fontSize: 16, fontWeight: 500, textAlign: "left", borderBottom: "1px solid rgba(245,230,208,0.08)" }}>{l}</button>
          ))}
          <button onClick={() => { onBook(); setMenuOpen(false) }} style={{ background: `linear-gradient(135deg,${C.teal},${C.tealLight})`, border: "none", color: "#fff", padding: "14px", borderRadius: 12, cursor: "pointer", fontSize: 15, fontWeight: 600, marginTop: 8 }}>Book Now</button>
          <button onClick={() => { onAdmin(); setMenuOpen(false) }} style={{ background: "rgba(212,160,74,0.15)", border: "1px solid rgba(212,160,74,0.3)", color: C.gold, padding: "12px", borderRadius: 12, cursor: "pointer", fontSize: 14, fontWeight: 500, marginTop: 4 }}>⚙️ Admin Panel</button>
        </div>
      )}

      <style>{`
        @media (max-width: 768px) {
          .bi-desktop-nav { display: none !important; }
          .bi-hamburger { display: flex !important; }
        }
        @media (min-width: 769px) {
          .bi-mobile-menu { display: none !important; }
        }
      `}</style>
    </nav>
  )
}

// ─── Hero ───
function Hero({ sRef, onBook }) {
  const [ld, setLd] = useState(false)
  useEffect(() => { setTimeout(() => setLd(true), 100) }, [])
  return (
    <section ref={sRef} style={{ position: "relative", minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden", background: `linear-gradient(135deg,${C.dark} 0%,${C.dark2} 40%,${C.dark} 70%,#0d2137 100%)` }}>
      <div style={{ position: "absolute", inset: 0 }}>
        <div style={{ position: "absolute", width: 600, height: 600, borderRadius: "50%", background: "radial-gradient(circle,rgba(46,139,154,0.08) 0%,transparent 70%)", top: "-10%", right: "-10%", animation: "hf 8s ease-in-out infinite" }} />
        <div style={{ position: "absolute", width: 400, height: 400, borderRadius: "50%", background: "radial-gradient(circle,rgba(212,160,74,0.06) 0%,transparent 70%)", bottom: "-5%", left: "-5%", animation: "hf 10s ease-in-out infinite reverse" }} />
      </div>
      <div style={{ textAlign: "center", zIndex: 2, padding: "0 24px", maxWidth: 800, opacity: ld ? 1 : 0, transform: ld ? "translateY(0)" : "translateY(30px)", transition: "all 1s cubic-bezier(0.16,1,0.3,1)" }}>
        <div style={{ display: "inline-block", padding: "6px 20px", borderRadius: 30, background: "rgba(46,139,154,0.1)", border: "1px solid rgba(46,139,154,0.2)", marginBottom: 24, fontSize: 13, color: C.teal, letterSpacing: 3, textTransform: "uppercase" }}>📍 San Juan, La Union</div>
        <h1 style={{ fontFamily: "'Playfair Display',serif", fontSize: "clamp(42px,7vw,80px)", fontWeight: 700, color: C.sand, margin: "0 0 8px", lineHeight: 1.1 }}>Balay Isabel</h1>
        <div style={{ width: 60, height: 3, background: `linear-gradient(90deg,${C.teal},${C.gold})`, margin: "20px auto", borderRadius: 2 }} />
        <p style={{ fontSize: "clamp(16px,2.5vw,22px)", color: "rgba(245,230,208,0.7)", maxWidth: 550, margin: "0 auto 40px", lineHeight: 1.7, fontWeight: 300 }}>Where the waves meet warmth — your private tropical escape on the shores of La Union</p>
        <div style={{ display: "flex", gap: 16, justifyContent: "center", flexWrap: "wrap" }}>
          <button onClick={onBook} style={{ background: `linear-gradient(135deg,${C.teal},${C.tealLight})`, border: "none", color: "#fff", padding: "16px 40px", borderRadius: 50, fontSize: 16, fontWeight: 600, cursor: "pointer", boxShadow: "0 4px 24px rgba(46,139,154,0.3)" }}>Book Now</button>
          <button onClick={() => document.getElementById("gallery")?.scrollIntoView({ behavior: "smooth" })} style={{ background: "transparent", border: "1px solid rgba(245,230,208,0.3)", color: C.sand, padding: "16px 36px", borderRadius: 50, fontSize: 16, fontWeight: 500, cursor: "pointer" }}>Explore Villa</button>
        </div>
        <div style={{ display: "flex", gap: 40, justifyContent: "center", marginTop: 60, flexWrap: "wrap" }}>
          {[{ n: "4", l: "Bedrooms" }, { n: "16", l: "Max Guests" }, { n: "5★", l: "Rated" }].map((x, i) => (
            <div key={i} style={{ textAlign: "center" }}>
              <div style={{ fontFamily: "'Playfair Display',serif", fontSize: 28, color: C.gold, fontWeight: 700 }}>{x.n}</div>
              <div style={{ fontSize: 12, color: "rgba(245,230,208,0.5)", letterSpacing: 2, textTransform: "uppercase", marginTop: 4 }}>{x.l}</div>
            </div>
          ))}
        </div>
      </div>
      <style>{`@keyframes hf{0%,100%{transform:translateY(0)}50%{transform:translateY(-20px)}}`}</style>
    </section>
  )
}

// ─── Gallery ───
function Gallery({ sRef }) {
  const [a, setA] = useState(0)
  return (
    <section ref={sRef} id="gallery" style={{ padding: "100px 24px", background: C.bg }}>
      <div style={{ maxWidth: 1100, margin: "0 auto" }}>
        <div style={{ textAlign: "center", marginBottom: 50 }}>
          <span style={{ fontSize: 13, color: C.teal, letterSpacing: 3, textTransform: "uppercase", fontWeight: 500 }}>Gallery</span>
          <h2 style={{ fontFamily: "'Playfair Display',serif", fontSize: "clamp(30px,4vw,44px)", color: C.dark, margin: "12px 0 0", fontWeight: 700 }}>A Glimpse of Paradise</h2>
        </div>
        <div style={{ borderRadius: 20, overflow: "hidden", marginBottom: 16, aspectRatio: "16/9", position: "relative", boxShadow: "0 20px 60px rgba(44,62,80,0.15)" }}>
          <img src={GALLERY_IMAGES[a]} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          <div style={{ position: "absolute", bottom: 20, left: 20, background: "rgba(0,0,0,0.5)", backdropFilter: "blur(8px)", padding: "8px 16px", borderRadius: 12, color: "#fff", fontSize: 14 }}>{a + 1}/{GALLERY_IMAGES.length}</div>
        </div>
        <div style={{ display: "flex", gap: 12, overflowX: "auto", paddingBottom: 8 }}>
          {GALLERY_IMAGES.map((img, i) => (
            <div key={i} onClick={() => setA(i)} style={{ flexShrink: 0, width: 120, height: 80, borderRadius: 12, overflow: "hidden", cursor: "pointer", border: a === i ? `3px solid ${C.teal}` : "3px solid transparent", opacity: a === i ? 1 : 0.6, transition: "all 0.3s" }}>
              <img src={img} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

// ─── Packages ───
function Packages({ sRef, settings, onBook }) {
  const [sel, setSel] = useState(null)
  return (
    <section ref={sRef} id="packages" style={{ padding: "100px 24px", background: `linear-gradient(180deg,${C.dark} 0%,${C.dark2} 100%)` }}>
      <div style={{ maxWidth: 1100, margin: "0 auto" }}>
        <div style={{ textAlign: "center", marginBottom: 50 }}>
          <span style={{ fontSize: 13, color: C.gold, letterSpacing: 3, textTransform: "uppercase", fontWeight: 500 }}>Packages</span>
          <h2 style={{ fontFamily: "'Playfair Display',serif", fontSize: "clamp(30px,4vw,44px)", color: C.sand, margin: "12px 0 0", fontWeight: 700 }}>Choose Your Stay</h2>
          <p style={{ color: "rgba(245,230,208,0.6)", marginTop: 12, fontSize: 15 }}>Extra guest: ₱{settings.extra_guest_fee}/person per night</p>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(190px,1fr))", gap: 18 }}>
          {settings.packages.map(pk => {
            const is = sel === pk.id
            return (
              <div key={pk.id} onClick={() => setSel(is ? null : pk.id)} style={{ background: is ? "rgba(46,139,154,0.12)" : "rgba(245,230,208,0.05)", border: is ? `2px solid ${C.teal}` : "2px solid rgba(245,230,208,0.1)", borderRadius: 18, padding: 24, cursor: "pointer", transition: "all 0.4s", transform: is ? "translateY(-4px)" : "none", textAlign: "center" }}>
                <div style={{ fontSize: 36, marginBottom: 10 }}>{pk.emoji}</div>
                <h3 style={{ fontFamily: "'Playfair Display',serif", color: C.sand, fontSize: 18, margin: "0 0 4px", fontWeight: 700 }}>{pk.name}</h3>
                <div style={{ color: "rgba(245,230,208,0.5)", fontSize: 12, marginBottom: 14 }}>up to {pk.guests} guests</div>
                <div style={{ fontSize: 26, fontWeight: 700, color: C.gold }}>₱{pk.price.toLocaleString()}</div>
                <div style={{ color: "rgba(245,230,208,0.4)", fontSize: 11 }}>per night</div>
                {is && <button onClick={e => { e.stopPropagation(); onBook(pk.id) }} style={{ marginTop: 14, background: `linear-gradient(135deg,${C.teal},${C.tealLight})`, border: "none", color: "#fff", padding: "10px 24px", borderRadius: 30, fontSize: 13, fontWeight: 600, cursor: "pointer" }}>Book This</button>}
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

// ─── Amenities ───
function Amens({ sRef }) {
  return (
    <section ref={sRef} id="amenities" style={{ padding: "100px 24px", background: C.bg }}>
      <div style={{ maxWidth: 1100, margin: "0 auto" }}>
        <div style={{ textAlign: "center", marginBottom: 50 }}>
          <span style={{ fontSize: 13, color: C.teal, letterSpacing: 3, textTransform: "uppercase", fontWeight: 500 }}>Amenities</span>
          <h2 style={{ fontFamily: "'Playfair Display',serif", fontSize: "clamp(30px,4vw,44px)", color: C.dark, margin: "12px 0 0", fontWeight: 700 }}>Everything You Need</h2>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(240px,1fr))", gap: 18 }}>
          {AMENITIES.map((a, i) => (
            <div key={i} style={{ background: "#fff", borderRadius: 16, padding: 24, boxShadow: "0 2px 16px rgba(44,62,80,0.05)", border: "1px solid rgba(44,62,80,0.05)" }}>
              <div style={{ fontSize: 32, marginBottom: 12 }}>{a.icon}</div>
              <h3 style={{ fontFamily: "'Playfair Display',serif", fontSize: 17, color: C.dark, margin: "0 0 6px", fontWeight: 600 }}>{a.name}</h3>
              <p style={{ fontSize: 13, color: "#7f8c8d", lineHeight: 1.6, margin: 0 }}>{a.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

// ─── Reviews ───
function Revs({ sRef }) {
  return (
    <section ref={sRef} id="reviews" style={{ padding: "100px 24px", background: `linear-gradient(180deg,${C.dark2} 0%,${C.dark} 100%)` }}>
      <div style={{ maxWidth: 1100, margin: "0 auto" }}>
        <div style={{ textAlign: "center", marginBottom: 50 }}>
          <span style={{ fontSize: 13, color: C.gold, letterSpacing: 3, textTransform: "uppercase", fontWeight: 500 }}>Reviews</span>
          <h2 style={{ fontFamily: "'Playfair Display',serif", fontSize: "clamp(30px,4vw,44px)", color: C.sand, margin: "12px 0 0", fontWeight: 700 }}>Guest Experiences</h2>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(270px,1fr))", gap: 18 }}>
          {SAMPLE_REVIEWS.map((r, i) => (
            <div key={i} style={{ background: "rgba(245,230,208,0.05)", border: "1px solid rgba(245,230,208,0.1)", borderRadius: 18, padding: 24 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 14 }}>
                <div style={{ width: 44, height: 44, borderRadius: "50%", background: `linear-gradient(135deg,${C.teal},${C.tealLight})`, display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontWeight: 700, fontSize: 14 }}>{r.av}</div>
                <div><div style={{ color: C.sand, fontWeight: 600, fontSize: 14 }}>{r.name}</div><div style={{ color: "rgba(245,230,208,0.4)", fontSize: 11 }}>{r.date}</div></div>
              </div>
              <div style={{ color: C.gold, fontSize: 13, marginBottom: 10 }}><Stars count={r.rating} /></div>
              <p style={{ color: "rgba(245,230,208,0.65)", fontSize: 13, lineHeight: 1.7, margin: 0, fontStyle: "italic" }}>"{r.text}"</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

// ─── House Rules & Cancellation Policy ───
function Policies({ sRef, settings }) {
  return (
    <section ref={sRef} id="policies" style={{ padding: "100px 24px", background: C.bg }}>
      <div style={{ maxWidth: 1100, margin: "0 auto" }}>
        <div style={{ textAlign: "center", marginBottom: 50 }}>
          <span style={{ fontSize: 13, color: C.teal, letterSpacing: 3, textTransform: "uppercase", fontWeight: 500 }}>Policies</span>
          <h2 style={{ fontFamily: "'Playfair Display',serif", fontSize: "clamp(30px,4vw,44px)", color: C.dark, margin: "12px 0 0", fontWeight: 700 }}>House Rules & Policies</h2>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(340px,1fr))", gap: 24 }}>
          {/* House Rules */}
          <div style={{ background: "#fff", borderRadius: 20, padding: 32, boxShadow: "0 4px 24px rgba(44,62,80,0.06)", border: "1px solid rgba(44,62,80,0.06)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 20 }}>
              <div style={{ width: 48, height: 48, borderRadius: 14, background: `${C.teal}12`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24 }}>📋</div>
              <h3 style={{ fontFamily: "'Playfair Display',serif", fontSize: 20, color: C.dark, fontWeight: 700, margin: 0 }}>House Rules</h3>
            </div>
            {(settings.house_rules || []).map((rule, i) => (
              <div key={i} style={{ display: "flex", gap: 10, marginBottom: 12, alignItems: "flex-start" }}>
                <div style={{ width: 6, height: 6, borderRadius: "50%", background: C.teal, marginTop: 7, flexShrink: 0 }} />
                <p style={{ fontSize: 14, color: "#555", lineHeight: 1.6, margin: 0 }}>{rule}</p>
              </div>
            ))}
          </div>

          {/* Cancellation Policy */}
          <div style={{ background: "#fff", borderRadius: 20, padding: 32, boxShadow: "0 4px 24px rgba(44,62,80,0.06)", border: "1px solid rgba(44,62,80,0.06)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 20 }}>
              <div style={{ width: 48, height: 48, borderRadius: 14, background: `${C.gold}18`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24 }}>🔄</div>
              <h3 style={{ fontFamily: "'Playfair Display',serif", fontSize: 20, color: C.dark, fontWeight: 700, margin: 0 }}>Cancellation Policy</h3>
            </div>
            {(settings.cancellation_policy || []).map((item, i) => (
              <div key={i} style={{ display: "flex", gap: 10, marginBottom: 12, alignItems: "flex-start" }}>
                <div style={{ width: 6, height: 6, borderRadius: "50%", background: C.gold, marginTop: 7, flexShrink: 0 }} />
                <p style={{ fontSize: 14, color: "#555", lineHeight: 1.6, margin: 0 }}>{item}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Check-in/out info */}
        <div style={{ marginTop: 24, background: `${C.teal}08`, border: `1px solid ${C.teal}22`, borderRadius: 16, padding: 24, display: "flex", justifyContent: "center", gap: 40, flexWrap: "wrap" }}>
          <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: 12, color: "#888", letterSpacing: 1, textTransform: "uppercase", marginBottom: 4 }}>Check-in</div>
            <div style={{ fontFamily: "'Playfair Display',serif", fontSize: 22, fontWeight: 700, color: C.dark }}>{settings.default_checkin_time || "2:00 PM"}</div>
          </div>
          <div style={{ width: 1, background: "#ddd" }} />
          <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: 12, color: "#888", letterSpacing: 1, textTransform: "uppercase", marginBottom: 4 }}>Check-out</div>
            <div style={{ fontFamily: "'Playfair Display',serif", fontSize: 22, fontWeight: 700, color: C.dark }}>{settings.default_checkout_time || "12:00 PM"}</div>
          </div>
        </div>
      </div>
    </section>
  )
}

// ─── Footer ───
function Footer({ settings }) {
  return (
    <footer style={{ padding: "50px 24px 30px", background: "#0d2137", textAlign: "center" }}>
      <span style={{ fontSize: 32 }}>🏠</span>
      <h3 style={{ fontFamily: "'Playfair Display',serif", color: C.sand, fontSize: 22, margin: "12px 0 6px" }}>Balay Isabel</h3>
      <p style={{ color: "rgba(245,230,208,0.4)", fontSize: 14 }}>San Juan, La Union, Philippines</p>
      {settings.contact_number && <p style={{ color: "rgba(245,230,208,0.5)", fontSize: 14, marginTop: 8 }}>📞 {settings.contact_number}</p>}
      {settings.fb_page && <p style={{ marginTop: 6 }}><a href={settings.fb_page} target="_blank" rel="noopener noreferrer" style={{ color: C.tealLight, fontSize: 14, textDecoration: "none" }}>📘 Visit our Facebook Page</a></p>}
      <div style={{ width: 40, height: 2, background: `linear-gradient(90deg,${C.teal},${C.gold})`, margin: "24px auto", borderRadius: 2 }} />
      <p style={{ color: "rgba(245,230,208,0.25)", fontSize: 12 }}>© 2025 Balay Isabel. All rights reserved.</p>
    </footer>
  )
}

// ══════════════════════════════════════════════
// MAIN APP
// ══════════════════════════════════════════════
export default function App() {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS)
  const [bookings, setBookings] = useState([])
  const [blocked, setBlocked] = useState([])
  const [showAdmin, setShowAdmin] = useState(false)
  const [showBook, setShowBook] = useState(false)
  const [prePkg, setPrePkg] = useState(null)
  const [loading, setLoading] = useState(true)
  const [dbConnected, setDbConnected] = useState(false)

  const refs = { Home: useRef(), Gallery: useRef(), Packages: useRef(), Amenities: useRef(), Reviews: useRef(), Policies: useRef() }

  // Load data on mount
  useEffect(() => {
    (async () => {
      try {
        const [s, b, bd] = await Promise.all([loadSettings(), loadBookings(), loadBlockedDates()])
        if (s) setSettings({ ...DEFAULT_SETTINGS, ...s })
        if (b) setBookings(b)
        if (bd) setBlocked(bd)
        setDbConnected(true)
      } catch (e) {
        console.log("Supabase not connected, using defaults:", e)
      }
      setLoading(false)
    })()
  }, [])

  const nav = sec => refs[sec]?.current?.scrollIntoView({ behavior: "smooth" })
  const openBook = (id) => { setPrePkg(id || null); setShowBook(true) }

  const onBookSubmit = async (bk) => {
    setBookings(prev => [bk, ...prev])
    if (dbConnected) await createBooking(bk)
  }

  const onSaveSettings = async (s) => {
    if (dbConnected) await dbSaveSettings(s)
  }

  const onUpdateBooking = async (id, status) => {
    if (dbConnected) await updateBookingStatus(id, status)
  }

  const onAddBlock = async (date) => {
    if (dbConnected) await dbAddBlock(date)
  }

  const onRemoveBlock = async (date) => {
    if (dbConnected) await dbRemoveBlock(date)
  }

  // Compute booked dates from confirmed bookings
  const bookedDates = bookings.filter(b => b.status === "confirmed").flatMap(b => {
    const dates = []; let d = new Date(b.check_in + "T00:00:00"); const end = new Date(b.check_out + "T00:00:00")
    while (d <= end) { dates.push(toISO(d)); d.setDate(d.getDate() + 1) } return dates
  })

  if (loading) return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: C.dark, color: C.sand }}>
      <div style={{ textAlign: "center" }}><div style={{ fontSize: 48, marginBottom: 16 }}>🏠</div>Loading Balay Isabel...</div>
    </div>
  )

  return (
    <div style={{ margin: 0, padding: 0, overflowX: "hidden" }}>
      <Navbar onNav={nav} onAdmin={() => setShowAdmin(true)} onBook={() => openBook()} />
      <Hero sRef={refs.Home} onBook={() => openBook()} />
      <Gallery sRef={refs.Gallery} />
      <Packages sRef={refs.Packages} settings={settings} onBook={id => openBook(id)} />
      <Amens sRef={refs.Amenities} />
      <Revs sRef={refs.Reviews} />
      <Policies sRef={refs.Policies} settings={settings} />
      <Footer settings={settings} />

      {showBook && <BookingModal settings={settings} blockedDates={blocked} bookedDates={bookedDates} onClose={() => setShowBook(false)} onSubmit={onBookSubmit} preselectedPkg={prePkg} />}
      {showAdmin && <AdminPanel settings={settings} setSettings={setSettings} bookings={bookings} setBookings={setBookings} blockedDates={blocked} setBlockedDates={setBlocked} onSaveSettings={onSaveSettings} onUpdateBooking={onUpdateBooking} onAddBlock={onAddBlock} onRemoveBlock={onRemoveBlock} onClose={() => setShowAdmin(false)} />}

      {!dbConnected && (
        <div style={{ position: "fixed", bottom: 16, right: 16, background: "#FFF3E0", border: "1px solid #FFD699", borderRadius: 12, padding: "10px 16px", fontSize: 12, color: "#8B6914", zIndex: 500, maxWidth: 280, boxShadow: "0 4px 12px rgba(0,0,0,0.1)" }}>
          ⚠️ Running in offline mode. Connect Supabase for persistent data.
        </div>
      )}
    </div>
  )
}
