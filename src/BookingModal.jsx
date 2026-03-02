import { useState } from 'react'
import { C, TIME_OPTIONS } from './defaults'
import { genId, fmtDate, daysBetween } from './utils'
import MiniCalendar from './MiniCalendar'

export default function BookingModal({ settings, blockedDates, bookedDates, onClose, onSubmit, preselectedPkg }) {
  const [step, setStep] = useState(1)
  const [form, setForm] = useState({
    first_name: "", last_name: "", email: "", phone: "",
    check_in: "", check_out: "",
    check_in_time: settings.default_checkin_time || "2:00 PM",
    check_out_time: settings.default_checkout_time || "12:00 PM",
    package_id: preselectedPkg || "", num_guests: "", special_req: "",
    payment_type: "full", proof_data: null, proof_name: ""
  })
  const [err, setErr] = useState("")

  const pkg = settings.packages.find(p => p.id === Number(form.package_id))
  const nights = daysBetween(form.check_in, form.check_out)
  const extraGuests = Math.max(0, Number(form.num_guests || 0) - (pkg?.guests || 0))
  const basePerNight = pkg ? pkg.price : 0
  const extraPerNight = extraGuests * settings.extra_guest_fee
  const totalPerNight = basePerNight + extraPerNight
  const totalPrice = totalPerNight * Math.max(nights, 1)
  const amountDue = form.payment_type === "half" ? Math.ceil(totalPrice * 0.5) : totalPrice

  const setField = (k, v) => setForm(f => ({ ...f, [k]: v }))
  const handleDateSelect = (ci, co) => setForm(f => ({ ...f, check_in: ci || "", check_out: co || "" }))

  const validate1 = () => {
    if (!form.first_name || !form.last_name || !form.phone || !form.check_in || !form.check_out || !form.package_id || !form.num_guests) {
      setErr("Please fill in all required fields."); return false
    }
    if (Number(form.num_guests) < 1) { setErr("Number of guests must be at least 1."); return false }
    setErr(""); return true
  }

  const handleFile = (e) => {
    const f = e.target.files[0]; if (!f) return
    if (f.size > 5 * 1024 * 1024) { setErr("File must be under 5MB."); return }
    const r = new FileReader()
    r.onload = () => setForm(prev => ({ ...prev, proof_data: r.result, proof_name: f.name }))
    r.readAsDataURL(f)
  }

  const handleSubmit = () => {
    if (!form.proof_data) { setErr("Please upload your payment screenshot."); return }
    setErr("")
    onSubmit({
      id: genId(),
      first_name: form.first_name, last_name: form.last_name,
      name: `${form.first_name} ${form.last_name}`,
      email: form.email, phone: form.phone,
      check_in: form.check_in, check_out: form.check_out,
      check_in_time: form.check_in_time, check_out_time: form.check_out_time,
      package_id: form.package_id, package_name: pkg?.name,
      num_guests: Number(form.num_guests), extra_guests: extraGuests,
      special_req: form.special_req,
      base_per_night: basePerNight, extra_per_night: extraPerNight,
      total_per_night: totalPerNight, nights, total_price: totalPrice,
      amount_paid: amountDue,
      payment_type: form.payment_type === "half" ? "50% Deposit" : "Full Payment",
      proof_data: form.proof_data, proof_name: form.proof_name,
      status: "pending",
      created_at: new Date().toISOString(),
    })
    setStep(4)
  }

  const inputS = { width: "100%", background: "#fff", border: "1px solid #d0d5dd", borderRadius: 10, padding: "11px 14px", color: C.dark, boxSizing: "border-box", fontSize: 14, outline: "none" }
  const labelS = { color: C.dark, fontSize: 13, fontWeight: 600, display: "block", marginBottom: 6 }

  const StepBar = () => (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 0, marginBottom: 28, padding: "0 10px" }}>
      {[{ n: 1, l: "DETAILS" }, { n: 2, l: "PAYMENT" }, { n: 3, l: "UPLOAD" }, { n: 4, l: "DONE" }].map((st, i) => (
        <div key={st.n} style={{ display: "flex", alignItems: "center" }}>
          <div style={{ textAlign: "center" }}>
            <div style={{
              width: 32, height: 32, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center",
              background: step > st.n ? C.green : step === st.n ? C.teal : "#ddd",
              color: "#fff", fontSize: 13, fontWeight: 700, margin: "0 auto 4px"
            }}>{step > st.n ? "✓" : st.n}</div>
            <div style={{ fontSize: 9, color: step >= st.n ? C.dark : "#aaa", fontWeight: 600, letterSpacing: 0.5 }}>{st.l}</div>
          </div>
          {i < 3 && <div style={{ width: 40, height: 2, background: step > st.n ? C.green : "#ddd", margin: "0 4px", marginBottom: 16 }} />}
        </div>
      ))}
    </div>
  )

  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 9999, background: "rgba(0,0,0,0.6)", backdropFilter: "blur(6px)", display: "flex", alignItems: "center", justifyContent: "center", padding: 12 }}>
      <div style={{ background: "#fff", borderRadius: 20, maxWidth: 520, width: "100%", maxHeight: "92vh", overflowY: "auto", boxShadow: "0 24px 80px rgba(0,0,0,0.25)" }}>
        {/* Header */}
        <div style={{ padding: "22px 24px 0" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <div>
              <div style={{ fontSize: 12, color: C.teal, fontWeight: 700, letterSpacing: 2, textTransform: "uppercase" }}>
                {step < 3 ? "RESERVE YOUR ROOM" : step === 3 ? "PAYMENT REQUIRED" : "BOOKING CONFIRMED"}
              </div>
              <h2 style={{ fontFamily: "'Playfair Display',serif", color: C.dark, margin: "4px 0 16px", fontSize: 26, fontWeight: 700 }}>Balay Isabel</h2>
            </div>
            <button onClick={onClose} style={{ background: "#f0f0f0", border: "none", width: 34, height: 34, borderRadius: "50%", cursor: "pointer", fontSize: 16, color: "#666", flexShrink: 0 }}>✕</button>
          </div>
          <div style={{ height: 1, background: "#e8e8e8", margin: "0 -24px 20px" }} />
          {step < 4 && <StepBar />}
        </div>

        <div style={{ padding: "0 24px 24px" }}>
          {err && <div style={{ background: "#fef2f2", border: "1px solid #fecaca", borderRadius: 10, padding: "10px 14px", marginBottom: 16, fontSize: 13, color: "#dc2626" }}>{err}</div>}

          {/* ── STEP 1 ── */}
          {step === 1 && (
            <div>
              <div style={{ background: `${C.teal}08`, border: `1px solid ${C.teal}22`, borderRadius: 12, padding: 16, marginBottom: 20 }}>
                <label style={labelS}>Select Package *</label>
                <select value={form.package_id} onChange={e => setField("package_id", e.target.value)} style={inputS}>
                  <option value="">— Choose a package —</option>
                  {settings.packages.map(p => <option key={p.id} value={p.id}>{p.emoji} {p.name} (up to {p.guests} guests) — ₱{p.price.toLocaleString()}/night</option>)}
                </select>
                {pkg && (
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 12, padding: "10px 14px", background: "#fff", borderRadius: 8, border: "1px solid #e8e8e8" }}>
                    <span style={{ fontSize: 14, fontWeight: 600, color: C.dark }}>{pkg.emoji} {pkg.name} · up to {pkg.guests} guests</span>
                    <span style={{ fontFamily: "'Playfair Display',serif", fontSize: 18, fontWeight: 700, color: C.dark }}>₱{pkg.price.toLocaleString()}<span style={{ fontSize: 13, fontWeight: 400, color: "#999" }}>/night</span></span>
                  </div>
                )}
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 14 }}>
                <div><label style={labelS}>First Name *</label><input value={form.first_name} onChange={e => setField("first_name", e.target.value)} placeholder="Maria" style={inputS} /></div>
                <div><label style={labelS}>Last Name *</label><input value={form.last_name} onChange={e => setField("last_name", e.target.value)} placeholder="Santos" style={inputS} /></div>
              </div>
              <div style={{ marginBottom: 14 }}><label style={labelS}>Email Address</label><input value={form.email} onChange={e => setField("email", e.target.value)} placeholder="maria@email.com" style={inputS} /></div>
              <div style={{ marginBottom: 14 }}><label style={labelS}>Phone Number *</label><input value={form.phone} onChange={e => setField("phone", e.target.value)} placeholder="+63 917 000 0000" style={inputS} /></div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 6 }}>
                <div><label style={labelS}>Check-in *</label><input type="date" value={form.check_in} onChange={e => handleDateSelect(e.target.value, form.check_out)} min={new Date().toISOString().split("T")[0]} style={inputS} /></div>
                <div><label style={labelS}>Check-out *</label><input type="date" value={form.check_out} onChange={e => handleDateSelect(form.check_in, e.target.value)} min={form.check_in || new Date().toISOString().split("T")[0]} style={inputS} /></div>
              </div>

              <div style={{ marginBottom: 14 }}>
                <MiniCalendar checkIn={form.check_in} checkOut={form.check_out} onSelectDate={handleDateSelect} blockedDates={blockedDates} bookedDates={bookedDates} />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 14 }}>
                <div><label style={labelS}>Check-in Time</label><select value={form.check_in_time} onChange={e => setField("check_in_time", e.target.value)} style={inputS}>{TIME_OPTIONS.map(t => <option key={t}>{t}</option>)}</select></div>
                <div><label style={labelS}>Check-out Time</label><select value={form.check_out_time} onChange={e => setField("check_out_time", e.target.value)} style={inputS}>{TIME_OPTIONS.map(t => <option key={t}>{t}</option>)}</select></div>
              </div>

              <div style={{ marginBottom: 14 }}><label style={labelS}>Number of Guests *</label><input type="number" min="1" max="20" value={form.num_guests} onChange={e => setField("num_guests", e.target.value)} placeholder="4" style={inputS} /></div>
              <div style={{ marginBottom: 20 }}><label style={{ ...labelS, fontWeight: 400 }}>Special Requests <span style={{ color: "#aaa" }}>(optional)</span></label><textarea value={form.special_req} onChange={e => setField("special_req", e.target.value)} placeholder="Late check-in, extra pillows, dietary needs..." rows={3} style={{ ...inputS, resize: "vertical" }} /></div>

              {pkg && form.check_in && form.check_out && form.num_guests && (
                <div style={{ background: `${C.teal}06`, border: `1.5px solid ${C.teal}25`, borderRadius: 12, padding: 18, marginBottom: 16 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6, fontSize: 14, color: "#555" }}>
                    <span>Base rate / night</span><span style={{ fontWeight: 600, color: C.dark }}>₱{basePerNight.toLocaleString()}</span>
                  </div>
                  {extraGuests > 0 && (
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6, fontSize: 14, color: "#555" }}>
                      <span>₱{settings.extra_guest_fee} × {extraGuests} extra guest{extraGuests > 1 ? "s" : ""} / night</span><span style={{ fontWeight: 600, color: C.dark }}>₱{extraPerNight.toLocaleString()}</span>
                    </div>
                  )}
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6, fontSize: 14, color: "#555" }}>
                    <span>₱{totalPerNight.toLocaleString()} × {nights} night{nights > 1 ? "s" : ""}</span><span style={{ fontWeight: 600, color: C.dark }}>₱{totalPrice.toLocaleString()}</span>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, color: "#aaa" }}>
                    <span>Taxes & fees</span><span>Included</span>
                  </div>
                  <div style={{ borderTop: "1.5px solid #e0e0e0", paddingTop: 10, marginTop: 6, display: "flex", justifyContent: "space-between" }}>
                    <span style={{ fontSize: 16, fontWeight: 700, color: C.dark }}>Total</span>
                    <span style={{ fontFamily: "'Playfair Display',serif", fontSize: 22, fontWeight: 700, color: C.teal }}>₱{totalPrice.toLocaleString()}</span>
                  </div>
                </div>
              )}

              <div style={{ display: "flex", gap: 12 }}>
                <button onClick={onClose} style={{ flex: 1, background: "#fff", border: "1.5px solid #d0d5dd", color: C.dark, padding: 13, borderRadius: 12, fontSize: 15, fontWeight: 600, cursor: "pointer" }}>Cancel</button>
                <button onClick={() => validate1() && setStep(2)} style={{ flex: 2, background: `linear-gradient(135deg,${C.teal},${C.tealLight})`, border: "none", color: "#fff", padding: 14, borderRadius: 12, fontSize: 15, fontWeight: 700, cursor: "pointer" }}>Continue →</button>
              </div>
            </div>
          )}

          {/* ── STEP 2 ── */}
          {step === 2 && (
            <div>
              <h3 style={{ fontSize: 16, fontWeight: 600, color: C.dark, marginBottom: 16 }}>Choose how much to pay now:</h3>
              {[
                { v: "full", l: "Full Payment", d: "Pay the complete amount now. No balance on check-in.", amt: totalPrice, c: C.teal },
                { v: "half", l: "50% Deposit", d: "Pay half now, remaining balance due on check-in.", amt: Math.ceil(totalPrice * 0.5), c: C.gold }
              ].map(opt => (
                <div key={opt.v} onClick={() => setField("payment_type", opt.v)} style={{
                  border: form.payment_type === opt.v ? `2px solid ${C.teal}` : "2px solid #e0e0e0",
                  borderRadius: 14, padding: 20, marginBottom: 12, cursor: "pointer",
                  background: form.payment_type === opt.v ? `${C.teal}06` : "#fff",
                  display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12
                }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 12, flex: 1 }}>
                    <div style={{ width: 22, height: 22, borderRadius: "50%", border: `2px solid ${form.payment_type === opt.v ? C.teal : "#ccc"}`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                      {form.payment_type === opt.v && <div style={{ width: 12, height: 12, borderRadius: "50%", background: C.teal }} />}
                    </div>
                    <div><div style={{ fontSize: 16, fontWeight: 700, color: C.dark }}>{opt.l}</div><div style={{ fontSize: 13, color: "#888" }}>{opt.d}</div></div>
                  </div>
                  <div style={{ fontFamily: "'Playfair Display',serif", fontSize: 22, fontWeight: 700, color: opt.c, flexShrink: 0 }}>₱{opt.amt.toLocaleString()}</div>
                </div>
              ))}
              <div style={{ background: "#FFF9E6", border: "1px solid #F5E6B8", borderRadius: 10, padding: "12px 16px", marginBottom: 20, display: "flex", gap: 10 }}>
                <span>💡</span><span style={{ fontSize: 13, color: "#7A6B3A", lineHeight: 1.5 }}>Your booking stays <strong>Pending</strong> until admin verifies your payment and confirms it.</span>
              </div>
              <div style={{ display: "flex", gap: 12 }}>
                <button onClick={() => setStep(1)} style={{ flex: 1, background: "#fff", border: "1.5px solid #d0d5dd", color: C.dark, padding: 13, borderRadius: 12, fontSize: 14, fontWeight: 600, cursor: "pointer" }}>← Back</button>
                <button onClick={() => setStep(3)} style={{ flex: 2, background: `linear-gradient(135deg,${C.teal},${C.tealLight})`, border: "none", color: "#fff", padding: 14, borderRadius: 12, fontSize: 15, fontWeight: 700, cursor: "pointer" }}>Continue to Payment →</button>
              </div>
            </div>
          )}

          {/* ── STEP 3 ── */}
          {step === 3 && (
            <div>
              <div style={{ background: `linear-gradient(135deg,${C.dark},${C.teal})`, borderRadius: 16, padding: 24, textAlign: "center", marginBottom: 24, color: "#fff" }}>
                <div style={{ fontSize: 11, letterSpacing: 2, textTransform: "uppercase", opacity: 0.7, marginBottom: 6 }}>AMOUNT TO PAY</div>
                <div style={{ fontFamily: "'Playfair Display',serif", fontSize: 42, fontWeight: 700 }}>₱{amountDue.toLocaleString()}</div>
                <div style={{ fontSize: 13, opacity: 0.7, marginTop: 4 }}>{form.payment_type === "full" ? "Full payment — no balance on check-in" : "50% deposit — remaining balance due on check-in"}</div>
              </div>

              <div style={{ marginBottom: 20 }}>
                <div style={{ fontSize: 15, fontWeight: 600, color: C.dark, marginBottom: 4 }}>Scan QR code to pay:</div>
                <div style={{ fontSize: 13, color: "#888", marginBottom: 14 }}>Account Name: <strong style={{ color: C.dark }}>Balay Isabel</strong></div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
                  {[{ name: "GCash", color: "#0070E0" }, { name: "Maya", color: "#00B140" }].map(pm => (
                    <div key={pm.name} style={{ border: "1px solid #e0e0e0", borderRadius: 14, padding: 16, textAlign: "center" }}>
                      <div style={{ display: "inline-block", background: pm.color, color: "#fff", padding: "4px 16px", borderRadius: 20, fontSize: 13, fontWeight: 700, marginBottom: 12 }}>{pm.name}</div>
                      <div style={{ width: 100, height: 100, background: "#f0f0f0", borderRadius: 10, margin: "0 auto 10px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, color: "#999" }}>QR Here</div>
                      <div style={{ fontSize: 12, color: "#999" }}>{pm.name} ·</div>
                      <div style={{ fontSize: 14, fontWeight: 700, color: C.dark }}>Balay Isabel</div>
                    </div>
                  ))}
                </div>
              </div>

              <div style={{ marginBottom: 16 }}>
                <div style={{ fontSize: 15, fontWeight: 600, color: C.dark, marginBottom: 10 }}>Upload your payment screenshot:</div>
                <div style={{ border: `2px dashed ${C.teal}44`, borderRadius: 14, padding: 28, textAlign: "center", background: `${C.teal}04`, position: "relative", cursor: "pointer" }}>
                  <input type="file" accept="image/*" onChange={handleFile} style={{ position: "absolute", inset: 0, opacity: 0, cursor: "pointer" }} />
                  {form.proof_data ? (
                    <div><img src={form.proof_data} alt="proof" style={{ maxHeight: 120, borderRadius: 8, marginBottom: 8 }} /><div style={{ fontSize: 13, color: C.teal, fontWeight: 600 }}>✓ {form.proof_name}</div><div style={{ fontSize: 12, color: "#999" }}>Click to change</div></div>
                  ) : (
                    <div><div style={{ fontSize: 36, marginBottom: 8 }}>📸</div><div style={{ fontSize: 14, fontWeight: 600, color: C.dark }}>Click to upload <span style={{ fontWeight: 400 }}>your payment screenshot</span></div><div style={{ fontSize: 12, color: "#aaa", marginTop: 4 }}>PNG, JPG accepted · Max 5MB</div></div>
                  )}
                </div>
              </div>

              <div style={{ background: "#FFF3E0", border: "1px solid #FFD699", borderRadius: 10, padding: "10px 14px", marginBottom: 20, fontSize: 12, color: "#8B6914", display: "flex", gap: 8, alignItems: "center" }}>
                <span>⚠️</span> Make sure the amount, date, and reference number are visible in the screenshot.
              </div>

              <div style={{ display: "flex", gap: 12 }}>
                <button onClick={() => { setStep(2); setErr("") }} style={{ background: "#fff", border: "1.5px solid #d0d5dd", color: C.dark, padding: "13px 20px", borderRadius: 12, fontSize: 14, fontWeight: 600, cursor: "pointer" }}>← Back</button>
                <button onClick={handleSubmit} style={{ flex: 1, background: `linear-gradient(135deg,${C.teal},${C.tealLight})`, border: "none", color: "#fff", padding: 14, borderRadius: 12, fontSize: 15, fontWeight: 700, cursor: "pointer" }}>Submit Payment Proof →</button>
              </div>
            </div>
          )}

          {/* ── STEP 4 ── */}
          {step === 4 && (
            <div style={{ textAlign: "center", padding: "10px 0" }}>
              <div style={{ width: 80, height: 80, borderRadius: "50%", background: `${C.green}15`, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px" }}>
                <span style={{ fontSize: 42 }}>🎉</span>
              </div>
              <h3 style={{ fontFamily: "'Playfair Display',serif", color: C.dark, fontSize: 24, margin: "0 0 8px" }}>Booking Submitted!</h3>
              <p style={{ color: "#888", fontSize: 14, lineHeight: 1.6, maxWidth: 360, margin: "0 auto 24px" }}>Your reservation is now <strong style={{ color: C.gold, fontSize: 15 }}>PENDING</strong>. We will verify your payment and confirm shortly.</p>
              <div style={{ background: "#f9f7f3", borderRadius: 14, padding: 20, textAlign: "left", marginBottom: 24, border: "1px solid #e8e0d4" }}>
                <div style={{ fontSize: 12, color: "#aaa", marginBottom: 10, letterSpacing: 1, textTransform: "uppercase" }}>Booking Summary</div>
                {[
                  ["Guest", `${form.first_name} ${form.last_name}`],
                  ["Package", `${pkg?.emoji} ${pkg?.name}`],
                  ["Guests", form.num_guests],
                  ["Check-in", `${fmtDate(form.check_in)} at ${form.check_in_time}`],
                  ["Check-out", `${fmtDate(form.check_out)} at ${form.check_out_time}`],
                  ["Nights", nights],
                  ["Total", `₱${totalPrice.toLocaleString()}`],
                  ["Paid", `₱${amountDue.toLocaleString()} (${form.payment_type === "half" ? "50%" : "Full"})`],
                ].map(([k, v], i) => (
                  <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "5px 0", borderBottom: i < 7 ? "1px solid #f0ece5" : "none" }}>
                    <span style={{ fontSize: 13, color: "#999" }}>{k}</span>
                    <span style={{ fontSize: 13, fontWeight: 600, color: C.dark }}>{v}</span>
                  </div>
                ))}
              </div>
              <button onClick={onClose} style={{ width: "100%", background: `linear-gradient(135deg,${C.teal},${C.tealLight})`, border: "none", color: "#fff", padding: 14, borderRadius: 12, fontSize: 15, fontWeight: 700, cursor: "pointer" }}>Done</button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
