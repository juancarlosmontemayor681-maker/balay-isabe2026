import { useState } from 'react'
import { C, TIME_OPTIONS } from './defaults'
import { fmtDate, toISO } from './utils'

export default function AdminPanel({ settings, setSettings, bookings, setBookings, blockedDates, setBlockedDates, onSaveSettings, onUpdateBooking, onAddBlock, onRemoveBlock, onClose }) {
  const [pass, setPass] = useState("")
  const [authed, setAuthed] = useState(false)
  const [tab, setTab] = useState("bookings")
  const [edit, setEdit] = useState(JSON.parse(JSON.stringify(settings)))
  const [saved, setSaved] = useState(false)
  const [newBlock, setNewBlock] = useState("")
  const [newRule, setNewRule] = useState("")
  const [newCancel, setNewCancel] = useState("")

  const login = () => { if (pass === settings.admin_password) setAuthed(true); else alert("Incorrect password") }

  const handleSave = async () => {
    setSettings(edit)
    await onSaveSettings(edit)
    setSaved(true); setTimeout(() => setSaved(false), 2000)
  }

  const updateStatus = async (id, status) => {
    const updated = bookings.map(b => b.id === id ? { ...b, status } : b)
    setBookings(updated)
    await onUpdateBooking(id, status)
  }

  const addBlock = async () => {
    if (!newBlock || blockedDates.includes(newBlock)) return
    const updated = [...blockedDates, newBlock]
    setBlockedDates(updated)
    await onAddBlock(newBlock)
    setNewBlock("")
  }

  const rmBlock = async (d) => {
    setBlockedDates(blockedDates.filter(x => x !== d))
    await onRemoveBlock(d)
  }

  const uPkg = (id, f, v) => setEdit(p => ({ ...p, packages: p.packages.map(pk => pk.id === id ? { ...pk, [f]: f === "price" || f === "guests" ? Number(v) : v } : pk) }))

  const stC = { pending: "#f39c12", confirmed: "#27ae60", declined: "#e74c3c" }
  const inputD = { width: "100%", background: "rgba(245,230,208,0.08)", border: "1px solid rgba(245,230,208,0.15)", borderRadius: 8, padding: "10px 12px", color: C.sand, fontSize: 14, outline: "none", boxSizing: "border-box" }
  const labelD = { color: "rgba(245,230,208,0.5)", fontSize: 11, display: "block", marginBottom: 4 }

  const TabBtn = ({ t, label }) => (
    <button onClick={() => setTab(t)} style={{
      background: tab === t ? `${C.teal}22` : "transparent",
      border: tab === t ? `1px solid ${C.teal}` : "1px solid transparent",
      color: tab === t ? C.tealLight : "rgba(245,230,208,0.5)",
      padding: "8px 12px", borderRadius: 10, cursor: "pointer", fontSize: 11, fontWeight: 600
    }}>{label}</button>
  )

  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 9999, background: "rgba(0,0,0,0.7)", backdropFilter: "blur(8px)", display: "flex", alignItems: "center", justifyContent: "center", padding: 12 }}>
      <div style={{ background: C.dark, borderRadius: 20, padding: "28px 24px", maxWidth: 680, width: "100%", maxHeight: "90vh", overflowY: "auto", border: "1px solid rgba(245,230,208,0.1)", boxShadow: "0 24px 80px rgba(0,0,0,0.4)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
          <h2 style={{ fontFamily: "'Playfair Display',serif", color: C.sand, margin: 0, fontSize: 22 }}>⚙️ Admin Panel</h2>
          <button onClick={onClose} style={{ background: "rgba(245,230,208,0.1)", border: "none", color: C.sand, width: 34, height: 34, borderRadius: "50%", cursor: "pointer", fontSize: 16 }}>✕</button>
        </div>

        {!authed ? (
          <div>
            <label style={labelD}>Admin Password</label>
            <div style={{ display: "flex", gap: 12 }}>
              <input type="password" value={pass} onChange={e => setPass(e.target.value)} onKeyDown={e => e.key === "Enter" && login()} placeholder="Password" style={{ ...inputD, flex: 1 }} />
              <button onClick={login} style={{ background: `linear-gradient(135deg,${C.teal},${C.tealLight})`, border: "none", color: "#fff", padding: "12px 20px", borderRadius: 10, fontWeight: 700, cursor: "pointer" }}>Login</button>
            </div>
            <p style={{ color: "rgba(245,230,208,0.25)", fontSize: 11, marginTop: 10 }}>Default: balayisabel2024</p>
          </div>
        ) : (
          <div>
            <div style={{ display: "flex", gap: 6, marginBottom: 20, flexWrap: "wrap" }}>
              <TabBtn t="bookings" label={`📋 Bookings (${bookings.length})`} />
              <TabBtn t="pricing" label="💰 Pricing" />
              <TabBtn t="dates" label={`📅 Blocked (${blockedDates.length})`} />
              <TabBtn t="rules" label="📜 House Rules" />
              <TabBtn t="settings" label="🔒 Settings" />
            </div>

            {/* ── BOOKINGS ── */}
            {tab === "bookings" && (
              bookings.length === 0 ? <div style={{ textAlign: "center", padding: 40, color: "rgba(245,230,208,0.3)" }}>No bookings yet.</div> :
                bookings.sort((a, b) => new Date(b.created_at) - new Date(a.created_at)).map(bk => (
                  <div key={bk.id} style={{ background: "rgba(245,230,208,0.04)", borderRadius: 14, padding: 18, marginBottom: 12, border: `1px solid ${stC[bk.status]}33` }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10, flexWrap: "wrap", gap: 8 }}>
                      <div>
                        <span style={{ color: C.sand, fontWeight: 600, fontSize: 15 }}>{bk.name}</span>
                        <span style={{ color: "rgba(245,230,208,0.4)", fontSize: 12, marginLeft: 10 }}>{bk.phone}</span>
                      </div>
                      <span style={{ background: `${stC[bk.status]}22`, color: stC[bk.status], padding: "3px 12px", borderRadius: 20, fontSize: 11, fontWeight: 700, textTransform: "uppercase" }}>{bk.status}</span>
                    </div>
                    <div style={{ fontSize: 12, color: "rgba(245,230,208,0.55)", lineHeight: 1.9 }}>
                      {bk.package_name} · {bk.num_guests} guests{bk.extra_guests > 0 ? ` (${bk.extra_guests} extra)` : ""} · {bk.nights} night{bk.nights > 1 ? "s" : ""}<br />
                      {fmtDate(bk.check_in)} {bk.check_in_time} → {fmtDate(bk.check_out)} {bk.check_out_time}<br />
                      Total: ₱{bk.total_price?.toLocaleString()} · Paid: ₱{bk.amount_paid?.toLocaleString()} ({bk.payment_type})
                    </div>
                    {bk.special_req && <div style={{ fontSize: 12, color: "rgba(245,230,208,0.4)", marginTop: 6, fontStyle: "italic" }}>Note: {bk.special_req}</div>}
                    {bk.proof_data && <div style={{ marginTop: 10 }}><img src={bk.proof_data} alt="proof" style={{ maxHeight: 140, borderRadius: 8, border: "1px solid rgba(245,230,208,0.1)" }} /></div>}
                    {bk.status === "pending" && (
                      <div style={{ display: "flex", gap: 10, marginTop: 12 }}>
                        <button onClick={() => updateStatus(bk.id, "confirmed")} style={{ flex: 1, background: C.green, border: "none", color: "#fff", padding: 9, borderRadius: 10, fontWeight: 600, cursor: "pointer", fontSize: 12 }}>✓ Confirm</button>
                        <button onClick={() => updateStatus(bk.id, "declined")} style={{ flex: 1, background: C.red, border: "none", color: "#fff", padding: 9, borderRadius: 10, fontWeight: 600, cursor: "pointer", fontSize: 12 }}>✗ Decline</button>
                      </div>
                    )}
                    {bk.status !== "pending" && <button onClick={() => updateStatus(bk.id, "pending")} style={{ marginTop: 10, background: "rgba(245,230,208,0.06)", border: "1px solid rgba(245,230,208,0.12)", color: "rgba(245,230,208,0.4)", padding: "6px 14px", borderRadius: 8, fontSize: 11, cursor: "pointer" }}>Reset to Pending</button>}
                  </div>
                ))
            )}

            {/* ── PRICING ── */}
            {tab === "pricing" && (
              <div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 16 }}>
                  <div><label style={labelD}>Extra Guest Fee (₱)</label><input type="number" value={edit.extra_guest_fee} onChange={e => setEdit(p => ({ ...p, extra_guest_fee: Number(e.target.value) }))} style={inputD} /></div>
                  <div><label style={labelD}>Night Differential (%)</label><input type="number" value={edit.night_diff_percent} onChange={e => setEdit(p => ({ ...p, night_diff_percent: Number(e.target.value) }))} style={inputD} /></div>
                </div>
                {edit.packages.map(pk => (
                  <div key={pk.id} style={{ background: "rgba(245,230,208,0.03)", borderRadius: 12, padding: 14, marginBottom: 10, border: "1px solid rgba(245,230,208,0.06)" }}>
                    <div style={{ color: C.sand, fontWeight: 600, fontSize: 14, marginBottom: 8 }}>{pk.emoji} {pk.name}</div>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                      <div><label style={{ ...labelD, fontSize: 10 }}>Max Guests</label><input type="number" value={pk.guests} onChange={e => uPkg(pk.id, "guests", e.target.value)} style={inputD} /></div>
                      <div><label style={{ ...labelD, fontSize: 10 }}>Price/Night (₱)</label><input type="number" value={pk.price} onChange={e => uPkg(pk.id, "price", e.target.value)} style={inputD} /></div>
                    </div>
                  </div>
                ))}
                <button onClick={handleSave} style={{ width: "100%", marginTop: 12, background: saved ? `linear-gradient(135deg,${C.green},#2ecc71)` : `linear-gradient(135deg,${C.gold},#c4913a)`, border: "none", color: "#fff", padding: 12, borderRadius: 12, fontSize: 14, fontWeight: 700, cursor: "pointer" }}>{saved ? "✓ Saved!" : "Save Pricing"}</button>
              </div>
            )}

            {/* ── BLOCKED DATES ── */}
            {tab === "dates" && (
              <div>
                <div style={{ display: "flex", gap: 10, marginBottom: 16 }}>
                  <input type="date" value={newBlock} onChange={e => setNewBlock(e.target.value)} min={toISO(new Date())} style={{ ...inputD, flex: 1 }} />
                  <button onClick={addBlock} style={{ background: `linear-gradient(135deg,${C.teal},${C.tealLight})`, border: "none", color: "#fff", padding: "10px 18px", borderRadius: 8, fontWeight: 700, cursor: "pointer", fontSize: 13 }}>Block</button>
                </div>
                {blockedDates.length === 0 ? <div style={{ textAlign: "center", padding: 24, color: "rgba(245,230,208,0.3)", fontSize: 13 }}>No blocked dates.</div> :
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>{blockedDates.sort().map(d => (
                    <div key={d} style={{ background: "rgba(232,100,90,0.1)", border: "1px solid rgba(232,100,90,0.3)", borderRadius: 8, padding: "6px 12px", display: "flex", alignItems: "center", gap: 8 }}>
                      <span style={{ color: C.sand, fontSize: 12 }}>{fmtDate(d)}</span>
                      <button onClick={() => rmBlock(d)} style={{ background: "rgba(232,100,90,0.3)", border: "none", color: "#fff", width: 20, height: 20, borderRadius: "50%", cursor: "pointer", fontSize: 11, display: "flex", alignItems: "center", justifyContent: "center" }}>✕</button>
                    </div>
                  ))}</div>}
              </div>
            )}

            {/* ── HOUSE RULES & CANCELLATION ── */}
            {tab === "rules" && (
              <div>
                <h3 style={{ color: C.gold, fontSize: 13, letterSpacing: 2, textTransform: "uppercase", marginBottom: 12 }}>House Rules</h3>
                {edit.house_rules?.map((rule, i) => (
                  <div key={i} style={{ display: "flex", gap: 8, marginBottom: 8, alignItems: "center" }}>
                    <span style={{ color: C.teal, fontSize: 14, flexShrink: 0 }}>•</span>
                    <input value={rule} onChange={e => {
                      const rules = [...edit.house_rules]; rules[i] = e.target.value;
                      setEdit(p => ({ ...p, house_rules: rules }))
                    }} style={{ ...inputD, flex: 1 }} />
                    <button onClick={() => {
                      const rules = edit.house_rules.filter((_, idx) => idx !== i)
                      setEdit(p => ({ ...p, house_rules: rules }))
                    }} style={{ background: "rgba(232,100,90,0.2)", border: "none", color: C.red, width: 28, height: 28, borderRadius: "50%", cursor: "pointer", fontSize: 14, flexShrink: 0 }}>✕</button>
                  </div>
                ))}
                <div style={{ display: "flex", gap: 8, marginBottom: 24 }}>
                  <input value={newRule} onChange={e => setNewRule(e.target.value)} placeholder="Add a new house rule..." style={{ ...inputD, flex: 1 }} onKeyDown={e => {
                    if (e.key === "Enter" && newRule.trim()) {
                      setEdit(p => ({ ...p, house_rules: [...(p.house_rules || []), newRule.trim()] })); setNewRule("")
                    }
                  }} />
                  <button onClick={() => { if (newRule.trim()) { setEdit(p => ({ ...p, house_rules: [...(p.house_rules || []), newRule.trim()] })); setNewRule("") } }}
                    style={{ background: `${C.teal}33`, border: `1px solid ${C.teal}`, color: C.teal, padding: "8px 14px", borderRadius: 8, cursor: "pointer", fontSize: 13, fontWeight: 600 }}>+ Add</button>
                </div>

                <h3 style={{ color: C.gold, fontSize: 13, letterSpacing: 2, textTransform: "uppercase", marginBottom: 12 }}>Cancellation Policy</h3>
                {edit.cancellation_policy?.map((item, i) => (
                  <div key={i} style={{ display: "flex", gap: 8, marginBottom: 8, alignItems: "center" }}>
                    <span style={{ color: C.gold, fontSize: 14, flexShrink: 0 }}>•</span>
                    <input value={item} onChange={e => {
                      const pol = [...edit.cancellation_policy]; pol[i] = e.target.value;
                      setEdit(p => ({ ...p, cancellation_policy: pol }))
                    }} style={{ ...inputD, flex: 1 }} />
                    <button onClick={() => {
                      const pol = edit.cancellation_policy.filter((_, idx) => idx !== i)
                      setEdit(p => ({ ...p, cancellation_policy: pol }))
                    }} style={{ background: "rgba(232,100,90,0.2)", border: "none", color: C.red, width: 28, height: 28, borderRadius: "50%", cursor: "pointer", fontSize: 14, flexShrink: 0 }}>✕</button>
                  </div>
                ))}
                <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
                  <input value={newCancel} onChange={e => setNewCancel(e.target.value)} placeholder="Add a cancellation rule..." style={{ ...inputD, flex: 1 }} onKeyDown={e => {
                    if (e.key === "Enter" && newCancel.trim()) {
                      setEdit(p => ({ ...p, cancellation_policy: [...(p.cancellation_policy || []), newCancel.trim()] })); setNewCancel("")
                    }
                  }} />
                  <button onClick={() => { if (newCancel.trim()) { setEdit(p => ({ ...p, cancellation_policy: [...(p.cancellation_policy || []), newCancel.trim()] })); setNewCancel("") } }}
                    style={{ background: `${C.teal}33`, border: `1px solid ${C.teal}`, color: C.teal, padding: "8px 14px", borderRadius: 8, cursor: "pointer", fontSize: 13, fontWeight: 600 }}>+ Add</button>
                </div>

                <button onClick={handleSave} style={{ width: "100%", background: saved ? `linear-gradient(135deg,${C.green},#2ecc71)` : `linear-gradient(135deg,${C.gold},#c4913a)`, border: "none", color: "#fff", padding: 12, borderRadius: 12, fontSize: 14, fontWeight: 700, cursor: "pointer" }}>{saved ? "✓ Saved!" : "Save Rules & Policy"}</button>
              </div>
            )}

            {/* ── SETTINGS ── */}
            {tab === "settings" && (
              <div>
                <div style={{ marginBottom: 14 }}><label style={labelD}>Contact Number</label><input value={edit.contact_number || ""} onChange={e => setEdit(p => ({ ...p, contact_number: e.target.value }))} style={inputD} /></div>
                <div style={{ marginBottom: 14 }}><label style={labelD}>Facebook Page</label><input value={edit.fb_page || ""} onChange={e => setEdit(p => ({ ...p, fb_page: e.target.value }))} style={inputD} /></div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 14 }}>
                  <div><label style={labelD}>Default Check-in Time</label><select value={edit.default_checkin_time} onChange={e => setEdit(p => ({ ...p, default_checkin_time: e.target.value }))} style={inputD}>{TIME_OPTIONS.map(t => <option key={t}>{t}</option>)}</select></div>
                  <div><label style={labelD}>Default Check-out Time</label><select value={edit.default_checkout_time} onChange={e => setEdit(p => ({ ...p, default_checkout_time: e.target.value }))} style={inputD}>{TIME_OPTIONS.map(t => <option key={t}>{t}</option>)}</select></div>
                </div>
                <div style={{ marginBottom: 16 }}><label style={labelD}>Admin Password</label><input type="password" value={edit.admin_password} onChange={e => setEdit(p => ({ ...p, admin_password: e.target.value }))} style={inputD} /></div>
                <button onClick={handleSave} style={{ width: "100%", background: saved ? `linear-gradient(135deg,${C.green},#2ecc71)` : `linear-gradient(135deg,${C.gold},#c4913a)`, border: "none", color: "#fff", padding: 12, borderRadius: 12, fontSize: 14, fontWeight: 700, cursor: "pointer" }}>{saved ? "✓ Saved!" : "Save Settings"}</button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
