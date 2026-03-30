import { describe, it, expect } from 'vitest'
import {
  getWeekStartDate,
  getWeekEndDate,
  getCurrentWeekStart,
  formatWeekRange,
  isCurrentWeek,
  getPreviousWeekStart,
  getNextWeekStart,
  isValidWeekStart,
} from '@/lib/week'

describe('Week Utilities', () => {
  describe('getWeekStartDate', () => {
    it('returns Monday for a Wednesday', () => {
      expect(getWeekStartDate(new Date('2026-03-18'))).toBe('2026-03-16')
    })

    it('returns same Monday for a Monday', () => {
      expect(getWeekStartDate(new Date('2026-03-16'))).toBe('2026-03-16')
    })

    it('returns Monday for a Saturday', () => {
      expect(getWeekStartDate(new Date('2026-03-21'))).toBe('2026-03-16')
    })

    it('returns Monday for a Sunday', () => {
      expect(getWeekStartDate(new Date('2026-03-22'))).toBe('2026-03-16')
    })

    it('returns Monday for a Friday', () => {
      expect(getWeekStartDate(new Date('2026-03-20'))).toBe('2026-03-16')
    })
  })

  describe('getWeekEndDate', () => {
    it('returns Friday for a Wednesday', () => {
      expect(getWeekEndDate(new Date('2026-03-18'))).toBe('2026-03-20')
    })

    it('returns Friday for a Monday', () => {
      expect(getWeekEndDate(new Date('2026-03-16'))).toBe('2026-03-20')
    })

    it('returns Friday for a Saturday (same week Friday)', () => {
      expect(getWeekEndDate(new Date('2026-03-21'))).toBe('2026-03-20')
    })
  })

  describe('formatWeekRange', () => {
    it('formats a same-month range', () => {
      expect(formatWeekRange('2026-03-16')).toBe('March 16 – 20, 2026')
    })

    it('formats a cross-month range', () => {
      expect(formatWeekRange('2026-03-30')).toBe('March 30 – April 3, 2026')
    })

    it('formats a cross-year range (edge case)', () => {
      expect(formatWeekRange('2025-12-29')).toBe('December 29 – January 2, 2026')
    })
  })

  describe('getNextWeekStart', () => {
    it('jumps forward by 7 days', () => {
      expect(getNextWeekStart('2026-03-16')).toBe('2026-03-23')
    })
  })

  describe('getPreviousWeekStart', () => {
    it('jumps backward by 7 days', () => {
      expect(getPreviousWeekStart('2026-03-16')).toBe('2026-03-09')
    })
  })

  describe('getCurrentWeekStart', () => {
    it('returns a Monday date string', () => {
      const result = getCurrentWeekStart()
      expect(result).toMatch(/^\d{4}-\d{2}-\d{2}$/)
      // The result should be a Monday
      const date = new Date(result + 'T00:00:00')
      const day = date.getUTCDay()
      expect(day).toBe(1) // Monday
    })
  })

  describe('isCurrentWeek', () => {
    it('returns true for the current week start', () => {
      const current = getCurrentWeekStart()
      expect(isCurrentWeek(current)).toBe(true)
    })

    it('returns false for a past week', () => {
      expect(isCurrentWeek('2020-01-06')).toBe(false)
    })
  })

  describe('isValidWeekStart', () => {
    it('returns true for a valid Monday date', () => {
      expect(isValidWeekStart('2026-03-16')).toBe(true)
    })

    it('returns true for another valid Monday', () => {
      expect(isValidWeekStart('2026-03-23')).toBe(true)
    })

    it('returns false for a Tuesday', () => {
      expect(isValidWeekStart('2026-03-17')).toBe(false)
    })

    it('returns false for a Sunday', () => {
      expect(isValidWeekStart('2026-03-22')).toBe(false)
    })

    it('returns false for invalid format', () => {
      expect(isValidWeekStart('not-a-date')).toBe(false)
    })

    it('returns false for empty string', () => {
      expect(isValidWeekStart('')).toBe(false)
    })

    it('returns false for partial date', () => {
      expect(isValidWeekStart('2026-03')).toBe(false)
    })
  })
})
