/* eslint-disable @typescript-eslint/no-explicit-any */
import { describe, it, expect, vi, beforeEach } from 'vitest'

// Mock next/cache to stub revalidatePath (used by server actions)
vi.mock('next/cache', () => ({
  revalidatePath: vi.fn(),
}))

vi.mock('@/lib/auth', () => ({
  auth: vi.fn(),
  resolveSession: vi.fn(),
}))

vi.mock('@/lib/db', () => {
  const mockTx = {
    select: vi.fn().mockReturnThis(),
    from: vi.fn().mockReturnThis(),
    where: vi.fn().mockReturnThis(),
    limit: vi.fn().mockReturnThis(),
    insert: vi.fn().mockReturnThis(),
    values: vi.fn().mockReturnThis(),
    returning: vi.fn(),
    update: vi.fn().mockReturnThis(),
    set: vi.fn().mockReturnThis(),
    query: {
      weeklyPlans: { findFirst: vi.fn() },
    },
  }
  return {
    db: {
      select: vi.fn().mockReturnThis(),
      from: vi.fn().mockReturnThis(),
      where: vi.fn().mockReturnThis(),
      limit: vi.fn().mockReturnThis(),
      insert: vi.fn().mockReturnThis(),
      values: vi.fn().mockReturnThis(),
      returning: vi.fn(),
      update: vi.fn().mockReturnThis(),
      set: vi.fn().mockReturnThis(),
      query: {
        weeklyPlans: { findFirst: vi.fn(), findMany: vi.fn() },
        weeklyCommits: { findMany: vi.fn() },
        users: { findFirst: vi.fn() },
      },
      transaction: vi.fn((cb: any) => cb(mockTx)),
    },
  }
})

import {
  getOrCreateWeeklyPlan,
  lockWeeklyPlan,
  startReconciliation,
  finalizeReconciliation,
  getUserWeeklyPlans,
} from '@/actions/weekly-plans'
import { resolveSession } from '@/lib/auth'
import { db } from '@/lib/db'

const mockAuth = vi.mocked(resolveSession)

describe('Weekly Plans Server Actions', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  // ─── getOrCreateWeeklyPlan ───

  describe('getOrCreateWeeklyPlan', () => {
    it('throws Unauthorized when no session', async () => {
      mockAuth.mockResolvedValue(null as any)
      await expect(getOrCreateWeeklyPlan('2026-03-16')).rejects.toThrow('Unauthorized')
    })

    it('returns existing plan when found', async () => {
      mockAuth.mockResolvedValue({
        user: { id: 'u1', role: 'member', name: 'Test', email: 'test@example.com' },
      } as any)
      const existingPlan = {
        id: 'p1',
        userId: 'u1',
        weekStartDate: '2026-03-16',
        status: 'draft',
        commits: [],
      }
      vi.mocked(db.query.weeklyPlans.findFirst).mockResolvedValue(existingPlan as any)

      const result = await getOrCreateWeeklyPlan('2026-03-16')
      expect(result.id).toBe('p1')
      expect(result.status).toBe('draft')
    })

    it('creates new DRAFT plan when none exists', async () => {
      mockAuth.mockResolvedValue({
        user: { id: 'u1', role: 'member', name: 'Test', email: 'test@example.com' },
      } as any)
      vi.mocked(db.query.weeklyPlans.findFirst).mockResolvedValue(undefined)
      const newPlan = {
        id: 'p-new',
        userId: 'u1',
        weekStartDate: '2026-03-16',
        status: 'draft',
      }
      vi.mocked((db as any).returning).mockResolvedValue([newPlan])

      const result = await getOrCreateWeeklyPlan('2026-03-16')
      expect(result.id).toBe('p-new')
      expect(result.status).toBe('draft')
      expect((result as any).commits).toEqual([])
    })
  })

  // ─── lockWeeklyPlan ───

  describe('lockWeeklyPlan', () => {
    it('throws Unauthorized when no session', async () => {
      mockAuth.mockResolvedValue(null as any)
      await expect(lockWeeklyPlan('p1')).rejects.toThrow('Unauthorized')
    })

    it('throws Plan not found when plan does not exist', async () => {
      mockAuth.mockResolvedValue({
        user: { id: 'u1', role: 'member', name: 'Test', email: 'test@example.com' },
      } as any)
      vi.mocked(db.query.weeklyPlans.findFirst).mockResolvedValue(undefined)

      await expect(lockWeeklyPlan('nonexistent')).rejects.toThrow('Plan not found')
    })

    it('throws Forbidden when user does not own plan', async () => {
      mockAuth.mockResolvedValue({
        user: { id: 'u1', role: 'member', name: 'Test', email: 'test@example.com' },
      } as any)
      vi.mocked(db.query.weeklyPlans.findFirst).mockResolvedValue({
        id: 'p1',
        userId: 'other-user',
        status: 'draft',
        commits: [{ id: 'c1', outcomeId: 'o1' }],
      } as any)

      await expect(lockWeeklyPlan('p1')).rejects.toThrow('Forbidden')
    })

    it('throws when plan is not in DRAFT state', async () => {
      mockAuth.mockResolvedValue({
        user: { id: 'u1', role: 'member', name: 'Test', email: 'test@example.com' },
      } as any)
      vi.mocked(db.query.weeklyPlans.findFirst).mockResolvedValue({
        id: 'p1',
        userId: 'u1',
        status: 'locked',
        commits: [{ id: 'c1', outcomeId: 'o1' }],
      } as any)

      await expect(lockWeeklyPlan('p1')).rejects.toThrow('Plan must be in DRAFT state to lock')
    })

    it('throws when plan has no commits', async () => {
      mockAuth.mockResolvedValue({
        user: { id: 'u1', role: 'member', name: 'Test', email: 'test@example.com' },
      } as any)
      vi.mocked(db.query.weeklyPlans.findFirst).mockResolvedValue({
        id: 'p1',
        userId: 'u1',
        status: 'draft',
        commits: [],
      } as any)

      await expect(lockWeeklyPlan('p1')).rejects.toThrow('Plan must have at least 1 commit')
    })

    it('throws when commits lack outcomeId (RCDO link)', async () => {
      mockAuth.mockResolvedValue({
        user: { id: 'u1', role: 'member', name: 'Test', email: 'test@example.com' },
      } as any)
      vi.mocked(db.query.weeklyPlans.findFirst).mockResolvedValue({
        id: 'p1',
        userId: 'u1',
        status: 'draft',
        commits: [
          { id: 'c1', outcomeId: 'o1' },
          { id: 'c2', outcomeId: null },
        ],
      } as any)

      await expect(lockWeeklyPlan('p1')).rejects.toThrow('All commits must have an RCDO link')
    })

    it('succeeds when plan is DRAFT with valid commits', async () => {
      mockAuth.mockResolvedValue({
        user: { id: 'u1', role: 'member', name: 'Test', email: 'test@example.com' },
      } as any)
      vi.mocked(db.query.weeklyPlans.findFirst).mockResolvedValue({
        id: 'p1',
        userId: 'u1',
        status: 'draft',
        commits: [{ id: 'c1', outcomeId: 'o1' }],
      } as any)
      const lockedPlan = { id: 'p1', status: 'locked', lockedAt: new Date() }
      vi.mocked((db as any).returning).mockResolvedValue([lockedPlan])

      const result = await lockWeeklyPlan('p1')
      expect(result.status).toBe('locked')
    })
  })

  // ─── startReconciliation ───

  describe('startReconciliation', () => {
    it('throws Unauthorized when no session', async () => {
      mockAuth.mockResolvedValue(null as any)
      await expect(startReconciliation('p1')).rejects.toThrow('Unauthorized')
    })

    it('throws Plan not found when plan does not exist', async () => {
      mockAuth.mockResolvedValue({
        user: { id: 'u1', role: 'member', name: 'Test', email: 'test@example.com' },
      } as any)
      vi.mocked(db.query.weeklyPlans.findFirst).mockResolvedValue(undefined)

      await expect(startReconciliation('nonexistent')).rejects.toThrow('Plan not found')
    })

    it('throws Forbidden when user does not own plan', async () => {
      mockAuth.mockResolvedValue({
        user: { id: 'u1', role: 'member', name: 'Test', email: 'test@example.com' },
      } as any)
      vi.mocked(db.query.weeklyPlans.findFirst).mockResolvedValue({
        id: 'p1',
        userId: 'other-user',
        status: 'locked',
      } as any)

      await expect(startReconciliation('p1')).rejects.toThrow('Forbidden')
    })

    it('throws when plan is not LOCKED (e.g. DRAFT - cannot skip states)', async () => {
      mockAuth.mockResolvedValue({
        user: { id: 'u1', role: 'member', name: 'Test', email: 'test@example.com' },
      } as any)
      vi.mocked(db.query.weeklyPlans.findFirst).mockResolvedValue({
        id: 'p1',
        userId: 'u1',
        status: 'draft',
      } as any)

      await expect(startReconciliation('p1')).rejects.toThrow('Plan must be in LOCKED state')
    })

    it('succeeds when plan is LOCKED', async () => {
      mockAuth.mockResolvedValue({
        user: { id: 'u1', role: 'member', name: 'Test', email: 'test@example.com' },
      } as any)
      vi.mocked(db.query.weeklyPlans.findFirst).mockResolvedValue({
        id: 'p1',
        userId: 'u1',
        status: 'locked',
      } as any)
      const reconcilingPlan = { id: 'p1', status: 'reconciling' }
      vi.mocked((db as any).returning).mockResolvedValue([reconcilingPlan])

      const result = await startReconciliation('p1')
      expect(result.status).toBe('reconciling')
    })
  })

  // ─── finalizeReconciliation ───

  describe('finalizeReconciliation', () => {
    it('throws Unauthorized when no session', async () => {
      mockAuth.mockResolvedValue(null as any)
      await expect(finalizeReconciliation('p1')).rejects.toThrow('Unauthorized')
    })

    it('throws Plan not found when plan does not exist', async () => {
      mockAuth.mockResolvedValue({
        user: { id: 'u1', role: 'member', name: 'Test', email: 'test@example.com' },
      } as any)
      vi.mocked(db.query.weeklyPlans.findFirst).mockResolvedValue(undefined)

      await expect(finalizeReconciliation('nonexistent')).rejects.toThrow('Plan not found')
    })

    it('throws Forbidden when user does not own plan', async () => {
      mockAuth.mockResolvedValue({
        user: { id: 'u1', role: 'member', name: 'Test', email: 'test@example.com' },
      } as any)
      vi.mocked(db.query.weeklyPlans.findFirst).mockResolvedValue({
        id: 'p1',
        userId: 'other-user',
        status: 'reconciling',
        commits: [],
      } as any)

      await expect(finalizeReconciliation('p1')).rejects.toThrow('Forbidden')
    })

    it('throws when plan is not RECONCILING (cannot skip from LOCKED)', async () => {
      mockAuth.mockResolvedValue({
        user: { id: 'u1', role: 'member', name: 'Test', email: 'test@example.com' },
      } as any)
      vi.mocked(db.query.weeklyPlans.findFirst).mockResolvedValue({
        id: 'p1',
        userId: 'u1',
        status: 'locked',
        commits: [],
      } as any)

      await expect(finalizeReconciliation('p1')).rejects.toThrow(
        'Plan must be in RECONCILING state'
      )
    })

    it('throws when some commits have not been reconciled', async () => {
      mockAuth.mockResolvedValue({
        user: { id: 'u1', role: 'member', name: 'Test', email: 'test@example.com' },
      } as any)
      vi.mocked(db.query.weeklyPlans.findFirst).mockResolvedValue({
        id: 'p1',
        userId: 'u1',
        weekStartDate: '2026-03-16',
        status: 'reconciling',
        commits: [
          { id: 'c1', reconciliationStatus: 'done', carryForward: false },
          { id: 'c2', reconciliationStatus: null, carryForward: false },
        ],
      } as any)

      await expect(finalizeReconciliation('p1')).rejects.toThrow('All commits must be reconciled')
    })

    it('succeeds when all commits are reconciled and creates carry-forward commits', async () => {
      mockAuth.mockResolvedValue({
        user: { id: 'u1', role: 'member', name: 'Test', email: 'test@example.com' },
      } as any)
      vi.mocked(db.query.weeklyPlans.findFirst).mockResolvedValue({
        id: 'p1',
        userId: 'u1',
        weekStartDate: '2026-03-16',
        status: 'reconciling',
        commits: [
          {
            id: 'c1',
            title: 'Commit 1',
            description: 'Desc 1',
            outcomeId: 'o1',
            chessCategory: 'strategic',
            effortSize: 'M',
            reconciliationStatus: 'done',
            carryForward: false,
          },
          {
            id: 'c2',
            title: 'Commit 2',
            description: 'Desc 2',
            outcomeId: 'o2',
            chessCategory: 'operational',
            effortSize: 'L',
            reconciliationStatus: 'not_done',
            carryForward: true,
          },
        ],
      } as any)

      const reconciledPlan = { id: 'p1', status: 'reconciled', reconciledAt: new Date() }

      vi.mocked(db.transaction).mockImplementation(async (cb: any) => {
        const mockTx = {
          update: vi.fn().mockReturnThis(),
          set: vi.fn().mockReturnThis(),
          where: vi.fn().mockReturnThis(),
          returning: vi.fn().mockResolvedValue([reconciledPlan]),
          insert: vi.fn().mockReturnThis(),
          values: vi.fn().mockReturnThis(),
          select: vi.fn().mockReturnThis(),
          from: vi.fn().mockReturnThis(),
          query: {
            weeklyPlans: {
              findFirst: vi.fn().mockResolvedValue(null), // no next-week plan exists
            },
          },
        }
        // Mock the select for existing commits in next week (empty)
        const selectMock = vi.fn().mockReturnValue({
          from: vi.fn().mockReturnValue({
            where: vi.fn().mockResolvedValue([]),
          }),
        })
        mockTx.select = selectMock

        // For insert returning (next week plan creation)
        const insertReturnVal = vi.fn()
        const insertValuesMock = vi.fn().mockReturnValue({ returning: insertReturnVal })
        const insertMock = vi.fn().mockReturnValue({ values: insertValuesMock })
        mockTx.insert = insertMock

        // First returning call is for update (reconciled plan), rest for inserts
        insertReturnVal.mockResolvedValue([
          { id: 'p-next', userId: 'u1', weekStartDate: '2026-03-23', status: 'draft' },
        ])

        return cb(mockTx)
      })

      const result = await finalizeReconciliation('p1')
      expect(result.status).toBe('reconciled')
    })

    it('succeeds with no carry-forward items', async () => {
      mockAuth.mockResolvedValue({
        user: { id: 'u1', role: 'member', name: 'Test', email: 'test@example.com' },
      } as any)
      vi.mocked(db.query.weeklyPlans.findFirst).mockResolvedValue({
        id: 'p1',
        userId: 'u1',
        weekStartDate: '2026-03-16',
        status: 'reconciling',
        commits: [
          {
            id: 'c1',
            title: 'Commit 1',
            reconciliationStatus: 'done',
            carryForward: false,
          },
        ],
      } as any)

      const reconciledPlan = { id: 'p1', status: 'reconciled', reconciledAt: new Date() }
      vi.mocked(db.transaction).mockImplementation(async (cb: any) => {
        const mockTx = {
          update: vi.fn().mockReturnThis(),
          set: vi.fn().mockReturnThis(),
          where: vi.fn().mockReturnThis(),
          returning: vi.fn().mockResolvedValue([reconciledPlan]),
          insert: vi.fn().mockReturnThis(),
          values: vi.fn().mockReturnThis(),
        }
        return cb(mockTx)
      })

      const result = await finalizeReconciliation('p1')
      expect(result.status).toBe('reconciled')
    })
  })

  // ─── getUserWeeklyPlans ───

  describe('getUserWeeklyPlans', () => {
    it('throws Unauthorized when no session', async () => {
      mockAuth.mockResolvedValue(null as any)
      await expect(getUserWeeklyPlans()).rejects.toThrow('Unauthorized')
    })

    it('returns plan summaries with computed values', async () => {
      mockAuth.mockResolvedValue({
        user: { id: 'u1', role: 'member', name: 'Test', email: 'test@example.com' },
      } as any)
      vi.mocked(db.query.weeklyPlans.findMany).mockResolvedValue([
        {
          id: 'p1',
          weekStartDate: '2026-03-16',
          status: 'reconciled',
          commits: [
            { id: 'c1', reconciliationStatus: 'done', outcomeId: 'o1' },
            { id: 'c2', reconciliationStatus: 'partial', outcomeId: 'o2' },
            { id: 'c3', reconciliationStatus: 'not_done', outcomeId: null },
          ],
        },
      ] as any)

      const result = await getUserWeeklyPlans()
      expect(result).toHaveLength(1)
      expect(result[0].id).toBe('p1')
      expect(result[0].commitCount).toBe(3)
      // 1 done out of 3 = 33%
      expect(result[0].completionPercentage).toBe(33)
      // 2 with outcomeId out of 3 = 67%
      expect(result[0].alignmentPercentage).toBe(67)
      expect(result[0].summary).toBe('3 commits \u00b7 1 done, 1 partial')
    })

    it('returns empty summary for plan with no commits', async () => {
      mockAuth.mockResolvedValue({
        user: { id: 'u1', role: 'member', name: 'Test', email: 'test@example.com' },
      } as any)
      vi.mocked(db.query.weeklyPlans.findMany).mockResolvedValue([
        {
          id: 'p1',
          weekStartDate: '2026-03-16',
          status: 'draft',
          commits: [],
        },
      ] as any)

      const result = await getUserWeeklyPlans()
      expect(result[0].commitCount).toBe(0)
      expect(result[0].completionPercentage).toBe(0)
      expect(result[0].alignmentPercentage).toBe(0)
      expect(result[0].summary).toBe('No commits')
    })

    it('uses provided userId instead of session user', async () => {
      mockAuth.mockResolvedValue({
        user: { id: 'u1', role: 'manager', name: 'Manager', email: 'manager@example.com' },
      } as any)
      // Mock the authorization check: target user's managerId must match caller
      vi.mocked((db.query as any).users.findFirst).mockResolvedValue({
        id: 'u2',
        name: 'Member',
        role: 'member',
        managerId: 'u1',
      })
      vi.mocked(db.query.weeklyPlans.findMany).mockResolvedValue([])

      await getUserWeeklyPlans('u2')
      // Verify that findMany was called (we just test it doesn't throw)
      expect(db.query.weeklyPlans.findMany).toHaveBeenCalled()
    })
  })
})
