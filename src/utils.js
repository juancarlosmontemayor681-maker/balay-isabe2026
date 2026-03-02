export const genId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6)

export const fmtDate = (d) => {
  if (!d) return ""
  return new Date(d + "T00:00:00").toLocaleDateString("en-PH", {
    month: "short", day: "numeric", year: "numeric"
  })
}

export const toISO = (d) => {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, "0")
  const dd = String(d.getDate()).padStart(2, "0")
  return `${y}-${m}-${dd}`
}

export const daysBetween = (a, b) => {
  if (!a || !b) return 0
  return Math.max(1, Math.round(
    (new Date(b + "T00:00:00") - new Date(a + "T00:00:00")) / (1000 * 60 * 60 * 24)
  ))
}
