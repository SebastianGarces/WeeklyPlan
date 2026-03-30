/**
 * Week utility functions for Monday-Friday business weeks.
 *
 * All week boundaries are Monday (start) to Friday (end).
 * Date strings use YYYY-MM-DD format.
 *
 * Uses UTC methods throughout to avoid timezone-related issues when
 * Date objects are created from date-only strings (which parse as UTC midnight).
 */

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
]

/**
 * Pads a number to two digits.
 */
function pad(n: number): string {
  return n.toString().padStart(2, '0')
}

/**
 * Formats a Date as YYYY-MM-DD using UTC values.
 */
function formatDateUTC(date: Date): string {
  return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`
}

/**
 * Parses a YYYY-MM-DD string into a Date at UTC midnight.
 * Using 'T00:00:00Z' ensures consistent UTC parsing.
 */
function parseDate(dateStr: string): Date {
  return new Date(dateStr + 'T00:00:00Z')
}

/**
 * Returns the Monday of the week containing the given date as YYYY-MM-DD.
 *
 * JavaScript Date.getUTCDay(): 0=Sunday, 1=Monday, ..., 6=Saturday
 * To get Monday: subtract (day - 1) days, but handle Sunday (day=0) as 6 days back.
 */
export function getWeekStartDate(date: Date): string {
  const d = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()))
  const day = d.getUTCDay()
  // If Sunday (0), go back 6 days. Otherwise go back (day - 1) days.
  const diff = day === 0 ? 6 : day - 1
  d.setUTCDate(d.getUTCDate() - diff)
  return formatDateUTC(d)
}

/**
 * Returns the Friday of the week containing the given date as YYYY-MM-DD.
 *
 * First get Monday, then add 4 days to reach Friday.
 */
export function getWeekEndDate(date: Date): string {
  const mondayStr = getWeekStartDate(date)
  const monday = parseDate(mondayStr)
  monday.setUTCDate(monday.getUTCDate() + 4)
  return formatDateUTC(monday)
}

/**
 * Returns the current week's Monday as YYYY-MM-DD.
 *
 * When running on a UTC server (e.g. Railway), Date gives UTC time which may
 * already be the next day relative to US-based users. We offset by -5 hours
 * (US Eastern) so the server's "today" matches the user's "today" for the
 * vast majority of the day. This avoids showing next week's data prematurely.
 */
export function getCurrentWeekStart(): string {
  const now = new Date()
  // Offset to US Eastern (UTC-5) so server "today" aligns with user "today"
  const US_EASTERN_OFFSET_MS = 5 * 60 * 60 * 1000
  const adjusted = new Date(now.getTime() - US_EASTERN_OFFSET_MS)
  const todayUTC = new Date(Date.UTC(adjusted.getUTCFullYear(), adjusted.getUTCMonth(), adjusted.getUTCDate()))
  return getWeekStartDate(todayUTC)
}

/**
 * Formats a week range from a Monday date string into a human-readable format.
 *
 * Same month:  "March 16 – 20, 2026"
 * Cross month: "March 30 – April 3, 2026"
 * Cross year:  "December 29 – January 2, 2026"
 */
export function formatWeekRange(weekStart: string): string {
  const monday = parseDate(weekStart)
  const friday = new Date(monday.getTime())
  friday.setUTCDate(friday.getUTCDate() + 4)

  const monMonth = MONTHS[monday.getUTCMonth()]
  const monDay = monday.getUTCDate()
  const friMonth = MONTHS[friday.getUTCMonth()]
  const friDay = friday.getUTCDate()
  const friYear = friday.getUTCFullYear()

  if (monday.getUTCMonth() === friday.getUTCMonth()) {
    // Same month: "March 16 – 20, 2026"
    return `${monMonth} ${monDay} – ${friDay}, ${friYear}`
  }

  // Cross month (possibly cross year): "March 30 – April 3, 2026"
  // or "December 29 – January 2, 2026"
  return `${monMonth} ${monDay} – ${friMonth} ${friDay}, ${friYear}`
}

/**
 * Returns true if the given weekStart string matches the current week's Monday.
 */
export function isCurrentWeek(weekStart: string): boolean {
  return weekStart === getCurrentWeekStart()
}

/**
 * Returns the Monday of the previous week (7 days back) as YYYY-MM-DD.
 */
export function getPreviousWeekStart(weekStart: string): string {
  const date = parseDate(weekStart)
  date.setUTCDate(date.getUTCDate() - 7)
  return formatDateUTC(date)
}

/**
 * Returns the Monday of the next week (7 days forward) as YYYY-MM-DD.
 */
export function getNextWeekStart(weekStart: string): string {
  const date = parseDate(weekStart)
  date.setUTCDate(date.getUTCDate() + 7)
  return formatDateUTC(date)
}

/**
 * Validates that a date string is a valid YYYY-MM-DD format and falls on a Monday.
 */
export function isValidWeekStart(dateStr: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return false
  const date = parseDate(dateStr)
  if (isNaN(date.getTime())) return false
  // Verify the date round-trips (catches invalid dates like 2026-02-30)
  if (formatDateUTC(date) !== dateStr) return false
  // Must be a Monday (getUTCDay() === 1)
  return date.getUTCDay() === 1
}
