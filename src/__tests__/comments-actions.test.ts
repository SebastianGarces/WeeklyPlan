/* eslint-disable @typescript-eslint/no-explicit-any */
import { describe, it, expect, vi, beforeEach } from 'vitest'

vi.mock('next/cache', () => ({
  revalidatePath: vi.fn(),
  revalidateTag: vi.fn(),
}))

// Mock auth
vi.mock('@/lib/auth', () => ({
  auth: vi.fn(),
  resolveSession: vi.fn(),
}))

// Mock db
vi.mock('@/lib/db', () => ({
  db: {
    query: {
      planComments: { findMany: vi.fn() },
      weeklyPlans: { findFirst: vi.fn() },
      users: { findFirst: vi.fn() },
    },
    insert: vi.fn(() => ({ values: vi.fn(() => ({ returning: vi.fn() })) })),
    delete: vi.fn(() => ({ where: vi.fn() })),
  },
}))

// Mock schema
vi.mock('@/lib/db/schema', () => ({
  planComments: { id: 'plan_comments.id', weeklyPlanId: 'plan_comments.weekly_plan_id' },
  weeklyPlans: { id: 'weekly_plans.id' },
  users: { id: 'users.id' },
}))

// Mock drizzle-orm
vi.mock('drizzle-orm', () => ({
  eq: vi.fn(),
  asc: vi.fn(),
}))

import { resolveSession } from '@/lib/auth'

const mockAuth = vi.mocked(resolveSession)

describe('Comments Server Actions', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('addPlanComment', () => {
    it('throws Unauthorized when no session', async () => {
      mockAuth.mockResolvedValue(null as any)
      const { addPlanComment } = await import('@/actions/comments')
      await expect(addPlanComment({ weeklyPlanId: 'p1', content: 'test' })).rejects.toThrow('Unauthorized')
    })

    it('throws error when content is empty', async () => {
      mockAuth.mockResolvedValue({
        user: { id: 'u1', role: 'manager', name: 'Test', email: 't@e.com' },
      } as any)
      const { addPlanComment } = await import('@/actions/comments')
      await expect(addPlanComment({ weeklyPlanId: 'p1', content: '' })).rejects.toThrow('Content is required')
    })
  })

  describe('getPlanComments', () => {
    it('throws Unauthorized when no session', async () => {
      mockAuth.mockResolvedValue(null as any)
      const { getPlanComments } = await import('@/actions/comments')
      await expect(getPlanComments('p1')).rejects.toThrow('Unauthorized')
    })
  })

  describe('deletePlanComment', () => {
    it('throws Unauthorized when no session', async () => {
      mockAuth.mockResolvedValue(null as any)
      const { deletePlanComment } = await import('@/actions/comments')
      await expect(deletePlanComment('c1')).rejects.toThrow('Unauthorized')
    })
  })
})
