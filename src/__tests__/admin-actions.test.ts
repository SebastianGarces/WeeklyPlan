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
      rallyCries: { findMany: vi.fn(), findFirst: vi.fn() },
      definingObjectives: { findMany: vi.fn() },
      outcomes: { findMany: vi.fn() },
      weeklyCommits: { findMany: vi.fn() },
    },
    insert: vi.fn(() => ({ values: vi.fn(() => ({ returning: vi.fn() })) })),
    update: vi.fn(() => ({ set: vi.fn(() => ({ where: vi.fn(() => ({ returning: vi.fn() })) })) })),
    delete: vi.fn(() => ({ where: vi.fn() })),
  },
}))

// Mock schema
vi.mock('@/lib/db/schema', () => ({
  rallyCries: { id: 'rally_cries.id', sortOrder: 'rally_cries.sort_order' },
  definingObjectives: { id: 'defining_objectives.id', rallyCryId: 'defining_objectives.rally_cry_id', sortOrder: 'defining_objectives.sort_order' },
  outcomes: { id: 'outcomes.id', definingObjectiveId: 'outcomes.defining_objective_id', sortOrder: 'outcomes.sort_order' },
  weeklyCommits: { outcomeId: 'weekly_commits.outcome_id' },
}))

// Mock drizzle-orm
vi.mock('drizzle-orm', () => ({
  eq: vi.fn(),
  sql: vi.fn(),
  count: vi.fn(),
  max: vi.fn(),
  inArray: vi.fn(),
}))

import { resolveSession } from '@/lib/auth'

const mockAuth = vi.mocked(resolveSession)

describe('Admin Server Actions', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('getAdminRcdoHierarchy', () => {
    it('throws Unauthorized when no session', async () => {
      mockAuth.mockResolvedValue(null as any)
      const { getAdminRcdoHierarchy } = await import('@/actions/admin')
      await expect(getAdminRcdoHierarchy()).rejects.toThrow('Unauthorized')
    })

    it('throws Forbidden when role is member', async () => {
      mockAuth.mockResolvedValue({
        user: { id: 'u1', role: 'member', name: 'Test', email: 't@e.com' },
      } as any)
      const { getAdminRcdoHierarchy } = await import('@/actions/admin')
      await expect(getAdminRcdoHierarchy()).rejects.toThrow('Forbidden')
    })

    it('throws Forbidden when role is manager', async () => {
      mockAuth.mockResolvedValue({
        user: { id: 'u1', role: 'manager', name: 'Test', email: 't@e.com' },
      } as any)
      const { getAdminRcdoHierarchy } = await import('@/actions/admin')
      await expect(getAdminRcdoHierarchy()).rejects.toThrow('Forbidden')
    })
  })

  describe('createRallyCry', () => {
    it('throws Unauthorized when no session', async () => {
      mockAuth.mockResolvedValue(null as any)
      const { createRallyCry } = await import('@/actions/admin')
      await expect(createRallyCry({ name: 'Test' })).rejects.toThrow('Unauthorized')
    })

    it('throws Forbidden when role is not admin', async () => {
      mockAuth.mockResolvedValue({
        user: { id: 'u1', role: 'member', name: 'Test', email: 't@e.com' },
      } as any)
      const { createRallyCry } = await import('@/actions/admin')
      await expect(createRallyCry({ name: 'Test' })).rejects.toThrow('Forbidden')
    })
  })

  describe('deleteRallyCry', () => {
    it('throws Unauthorized when no session', async () => {
      mockAuth.mockResolvedValue(null as any)
      const { deleteRallyCry } = await import('@/actions/admin')
      await expect(deleteRallyCry('rc1')).rejects.toThrow('Unauthorized')
    })

    it('throws Forbidden when role is not admin', async () => {
      mockAuth.mockResolvedValue({
        user: { id: 'u1', role: 'manager', name: 'Test', email: 't@e.com' },
      } as any)
      const { deleteRallyCry } = await import('@/actions/admin')
      await expect(deleteRallyCry('rc1')).rejects.toThrow('Forbidden')
    })
  })

  describe('getRallyCryImpact', () => {
    it('throws Unauthorized when no session', async () => {
      mockAuth.mockResolvedValue(null as any)
      const { getRallyCryImpact } = await import('@/actions/admin')
      await expect(getRallyCryImpact('rc1')).rejects.toThrow('Unauthorized')
    })

    it('throws Forbidden when role is not admin', async () => {
      mockAuth.mockResolvedValue({
        user: { id: 'u1', role: 'member', name: 'Test', email: 't@e.com' },
      } as any)
      const { getRallyCryImpact } = await import('@/actions/admin')
      await expect(getRallyCryImpact('rc1')).rejects.toThrow('Forbidden')
    })
  })
})
