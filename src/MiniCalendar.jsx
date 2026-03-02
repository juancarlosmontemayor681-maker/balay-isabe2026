import { useState } from 'react'
import { C } from './defaults'
import { toISO } from './utils'

export default function MiniCalendar({ checkIn, checkOut, onSelectDate, blockedDates, bookedDates }) {
  const today = new Date(); today.setHours(0, 0, 0, 0)
  const [viewMonth, setViewMonth] = useState(today.getMonth())
  const [viewYear, setViewYear] = useState(today.getFullYear())

  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate()
  const firstDay = new Date(viewYear, viewMonth, 1).getDay()
  const monthName = new Date(viewYear, viewMonth).toLocaleDateString("en-US", { month: "long", year: "numeric" })

  const prev = () => { if (viewMonth === 0) { setViewMonth(11); setViewYear(y => y - 1) } else setViewMonth(m => m - 1) }
  const next = () => { if (viewMonth === 11) { setViewMonth(0); setViewYear(y => y + 1) } else setViewMonth(m => m + 1) }

  const handleClick = (ds, disabled) => {
    if (disabled) return
    if (!checkIn || (checkIn && checkOut)) onSelectDate(ds, null)
    else if (ds > checkIn) onSelectDate(checkIn, ds)
    else onSelectDate(ds, null)
  }

  const cells = []
  for (let i = 0; i < firstDay; i++) cells.push(null)
  for (let d = 1; d <= daysInMonth; d++) cells.push(d)

  return (
    <div style={{ border: `1px solid ${C.teal}33`, borderRadius: 16, padding: 20, background: "#fff" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <button onClick={prev} style={{ width: 36, height: 36, borderRadius: "50%", border: `1px solid ${C.teal}44`, background: "#fff", cursor: "pointer", fontSize: 16, color: C.dark, display: "flex", alignItems: "center", justifyContent: "center" }}>‹</button>
        <span style={{ fontFamily: "'Playfair Display',serif", fontSize: 18, fontWeight: 700, color: C.dark }}>{monthName}</span>
        <button onClick={next} style={{ width: 36, height: 36, borderRadius: "50%", border: `1px solid ${C.teal}44`, background: "#fff", cursor: "pointer", fontSize: 16, color: C.dark, display: "flex", alignItems: "center", justifyContent: "center" }}>›</button>
      </div>

      <div style={{ display: "flex", gap: 14, marginBottom: 14, flexWrap: "wrap" }}>
        {[
          { c: `${C.teal}15`, b: C.teal, l: "Available" },
          { c: "#eee", b: "#ccc", l: "Unavailable" },
          { c: `${C.red}20`, b: C.red, l: "Booked" },
          { c: C.teal, b: C.teal, l: "Selected" }
        ].map((x, i) => (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 5 }}>
            <div style={{ width: 14, height: 14, borderRadius: 3, background: i === 3 ? x.c : x.c, border: `1.5px solid ${x.b}` }} />
            <span style={{ fontSize: 11, color: "#888" }}>{x.l}</span>
          </div>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(7,1fr)", gap: 4, marginBottom: 6 }}>
        {["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"].map(d => (
          <div key={d} style={{ textAlign: "center", fontSize: 11, fontWeight: 700, color: "#999", padding: "4px 0" }}>{d}</div>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(7,1fr)", gap: 4 }}>
        {cells.map((day, i) => {
          if (!day) return <div key={`e${i}`} />
          const date = new Date(viewYear, viewMonth, day)
          const ds = toISO(date)
          const past = date < today
          const blocked = blockedDates.includes(ds)
          const booked = bookedDates.includes(ds)
          const disabled = past || blocked || booked
          const selected = ds === checkIn || ds === checkOut
          const inRange = checkIn && checkOut && ds > checkIn && ds < checkOut
          const isToday = toISO(today) === ds

          let bg = `${C.teal}10`, border = C.teal, color = C.dark
          if (selected) { bg = C.teal; color = "#fff"; border = C.teal }
          else if (inRange) { bg = `${C.teal}20`; border = `${C.teal}55` }
          else if (booked) { bg = `${C.red}15`; border = `${C.red}55`; color = C.red }
          else if (past) { bg = "#f5f5f5"; border = "#ddd"; color = "#bbb" }
          else if (blocked) { bg = "#eee"; border = "#ccc"; color = "#aaa" }

          return (
            <div key={ds} onClick={() => handleClick(ds, disabled)} style={{
              textAlign: "center", padding: "8px 4px", borderRadius: 8,
              background: bg, border: `1.5px solid ${border}`,
              color, fontSize: 14, fontWeight: selected ? 700 : 500,
              cursor: disabled ? "not-allowed" : "pointer", transition: "all 0.2s", position: "relative",
            }}>
              {day}
              {isToday && <div style={{ width: 5, height: 5, borderRadius: "50%", background: C.teal, margin: "2px auto 0" }} />}
            </div>
          )
        })}
      </div>
    </div>
  )
}
