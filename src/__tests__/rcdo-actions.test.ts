/* eslint-disable @typescript-eslint/no-explicit-any */
import { describe, it, expect, vi, beforeEach } from 'vitest'

// Mock auth
vi.mock('@/lib/auth', () => ({
  auth: vi.fn(),
  resolveSession: vi.fn(),
}))

// Mock db
vi.mock('@/lib/db', () => ({
  db: {
    query: {
      rallyCries: {
        findMany: vi.fn(),
      },
    },
  },
}))

import { getRcdoHierarchy, searchRcdo } from '@/actions/rcdo'
import { resolveSession } from '@/lib/auth'
import { db } from '@/lib/db'

const mockAuth = vi.mocked(resolveSession)
const mockFindMany = vi.mocked(db.query.rallyCries.findMany)

const mockHierarchy = [
  {
    id: 'rc-1',
    name: 'Revenue Growth',
    description: 'Drive revenue',
    isActive: true,
    sortOrder: 1,
    definingObjectives: [
      {
        id: 'do-1',
        name: 'Platform Expansion',
        sortOrder: 1,
        outcomes: [
          { id: 'o-1', name: 'Launch SSO by Q2', sortOrder: 1 },
          { id: 'o-2', name: 'Onboard 5 enterprise clients', sortOrder: 2 },
        ],
      },
    ],
  },
  {
    id: 'rc-2',
    name: 'Customer Delight',
    description: 'Delight customers',
    isActive: true,
    sortOrder: 2,
    definingObjectives: [
      {
        id: 'do-2',
        name: 'User Experience',
        sortOrder: 1,
        outcomes: [
          { id: 'o-3', name: 'Reduce page load to <2s', sortOrder: 1 },
        ],
      },
    ],
  },
]

describe('RCDO Server Actions', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('getRcdoHierarchy', () => {
    it('returns nested RCDO structure', async () => {
      mockAuth.mockResolvedValue({ user: { id: 'u1', role: 'member', name: 'Test', email: 'test@example.com' } } as any)
      mockFindMany.mockResolvedValue(mockHierarchy as any)

      const result = await getRcdoHierarchy()
      expect(result).toHaveLength(2)
      expect(result[0].name).toBe('Revenue Growth')
      expect(result[0].definingObjectives[0].name).toBe('Platform Expansion')
      expect(result[0].definingObjectives[0].outcomes).toHaveLength(2)
    })

    it('maps only id and name fields in the response', async () => {
      mockAuth.mockResolvedValue({ user: { id: 'u1', role: 'member', name: 'Test', email: 'test@example.com' } } as any)
      mockFindMany.mockResolvedValue(mockHierarchy as any)

      const result = await getRcdoHierarchy()
      const rc = result[0]
      expect(rc).toEqual({
        id: 'rc-1',
        name: 'Revenue Growth',
        definingObjectives: [
          {
            id: 'do-1',
            name: 'Platform Expansion',
            outcomes: [
              { id: 'o-1', name: 'Launch SSO by Q2' },
              { id: 'o-2', name: 'Onboard 5 enterprise clients' },
            ],
          },
        ],
      })
    })

    it('throws Unauthorized when no session', async () => {
      mockAuth.mockResolvedValue(null as any)
      await expect(getRcdoHierarchy()).rejects.toThrow('Unauthorized')
    })

    it('throws Unauthorized when session has no user', async () => {
      mockAuth.mockResolvedValue({} as any)
      await expect(getRcdoHierarchy()).rejects.toThrow('Unauthorized')
    })
  })

  describe('searchRcdo', () => {
    it('filters results by query string matching an outcome', async () => {
      mockAuth.mockResolvedValue({ user: { id: 'u1', role: 'member', name: 'Test', email: 'test@example.com' } } as any)
      mockFindMany.mockResolvedValue(mockHierarchy as any)

      const result = await searchRcdo('SSO')
      expect(result.length).toBeGreaterThan(0)
      expect(result.some((r) => r.name.includes('SSO'))).toBe(true)
      expect(result[0].type).toBe('outcome')
    })

    it('filters results by query string matching a rally cry', async () => {
      mockAuth.mockResolvedValue({ user: { id: 'u1', role: 'member', name: 'Test', email: 'test@example.com' } } as any)
      mockFindMany.mockResolvedValue(mockHierarchy as any)

      const result = await searchRcdo('Revenue')
      expect(result.length).toBeGreaterThan(0)
      expect(result.some((r) => r.type === 'rallyCry' && r.name === 'Revenue Growth')).toBe(true)
    })

    it('filters results by query string matching a defining objective', async () => {
      mockAuth.mockResolvedValue({ user: { id: 'u1', role: 'member', name: 'Test', email: 'test@example.com' } } as any)
      mockFindMany.mockResolvedValue(mockHierarchy as any)

      const result = await searchRcdo('Platform')
      expect(result.length).toBeGreaterThan(0)
      expect(result.some((r) => r.type === 'definingObjective' && r.name === 'Platform Expansion')).toBe(true)
    })

    it('performs case-insensitive search', async () => {
      mockAuth.mockResolvedValue({ user: { id: 'u1', role: 'member', name: 'Test', email: 'test@example.com' } } as any)
      mockFindMany.mockResolvedValue(mockHierarchy as any)

      const result = await searchRcdo('revenue')
      expect(result.length).toBeGreaterThan(0)
      expect(result.some((r) => r.name === 'Revenue Growth')).toBe(true)
    })

    it('returns results with correct path breadcrumb', async () => {
      mockAuth.mockResolvedValue({ user: { id: 'u1', role: 'member', name: 'Test', email: 'test@example.com' } } as any)
      mockFindMany.mockResolvedValue(mockHierarchy as any)

      const result = await searchRcdo('SSO')
      const ssoResult = result.find((r) => r.name.includes('SSO'))
      expect(ssoResult).toBeDefined()
      expect(ssoResult!.path).toBe('Revenue Growth > Platform Expansion > Launch SSO by Q2')
    })

    it('returns empty array when no matches', async () => {
      mockAuth.mockResolvedValue({ user: { id: 'u1', role: 'member', name: 'Test', email: 'test@example.com' } } as any)
      mockFindMany.mockResolvedValue(mockHierarchy as any)

      const result = await searchRcdo('zzzznonexistent')
      expect(result).toHaveLength(0)
    })

    it('throws Unauthorized when no session', async () => {
      mockAuth.mockResolvedValue(null as any)
      await expect(searchRcdo('test')).rejects.toThrow('Unauthorized')
    })
  })
})
