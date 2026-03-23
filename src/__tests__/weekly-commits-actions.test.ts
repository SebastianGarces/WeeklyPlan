/* eslint-disable @typescript-eslint/no-explicit-any */
import { describe, it, expect, vi, beforeEach } from 'vitest'

vi.mock('next/cache', () => ({
  revalidatePath: vi.fn(),
  revalidateTag: vi.fn(),
}))

vi.mock('@/lib/auth', () => ({
  auth: vi.fn(),
  resolveSession: vi.fn(),
}))

vi.mock('@/lib/db', () => ({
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
    delete: vi.fn().mockReturnThis(),
    query: {
      weeklyCommits: { findFirst: vi.fn() },
      weeklyPlans: { findFirst: vi.fn() },
    },
  },
}))

import { createCommit, updateCommit, deleteCommit, reorderCommits, reconcileCommit } from '@/actions/weekly-commits'
import { resolveSession } from '@/lib/auth'
import { db } from '@/lib/db'

const mockAuth = vi.mocked(resolveSession)
const mockFindFirstCommit = vi.mocked(db.query.weeklyCommits.findFirst)
const mockFindFirstPlan = vi.mocked(db.query.weeklyPlans.findFirst)

const mockSession = { user: { id: 'u1', role: 'member', name: 'Test', email: 'test@example.com' } } as any

describe('Weekly Commits Server Actions', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('createCommit', () => {
    it('throws Unauthorized when no session', async () => {
      mockAuth.mockResolvedValue(null as any)
      await expect(createCommit({ weeklyPlanId: 'p1', title: 'Test' })).rejects.toThrow('Unauthorized')
    })

    it('throws Unauthorized when session has no user', async () => {
      mockAuth.mockResolvedValue({} as any)
      await expect(createCommit({ weeklyPlanId: 'p1', title: 'Test' })).rejects.toThrow('Unauthorized')
    })

    it('throws when plan is not found', async () => {
      mockAuth.mockResolvedValue(mockSession)
      mockFindFirstPlan.mockResolvedValue(undefined as any)
      await expect(createCommit({ weeklyPlanId: 'p1', title: 'Test' })).rejects.toThrow('Plan not found')
    })

    it('throws Forbidden when user does not own the plan', async () => {
      mockAuth.mockResolvedValue(mockSession)
      mockFindFirstPlan.mockResolvedValue({ id: 'p1', userId: 'other-user', status: 'draft', commits: [] } as any)
      await expect(createCommit({ weeklyPlanId: 'p1', title: 'Test' })).rejects.toThrow('Forbidden')
    })

    it('throws when plan is not DRAFT', async () => {
      mockAuth.mockResolvedValue(mockSession)
      mockFindFirstPlan.mockResolvedValue({ id: 'p1', userId: 'u1', status: 'locked', commits: [] } as any)
      await expect(createCommit({ weeklyPlanId: 'p1', title: 'Test' })).rejects.toThrow('DRAFT')
    })

    it('throws when plan is RECONCILING', async () => {
      mockAuth.mockResolvedValue(mockSession)
      mockFindFirstPlan.mockResolvedValue({ id: 'p1', userId: 'u1', status: 'reconciling', commits: [] } as any)
      await expect(createCommit({ weeklyPlanId: 'p1', title: 'Test' })).rejects.toThrow('DRAFT')
    })

    it('throws when plan is RECONCILED', async () => {
      mockAuth.mockResolvedValue(mockSession)
      mockFindFirstPlan.mockResolvedValue({ id: 'p1', userId: 'u1', status: 'reconciled', commits: [] } as any)
      await expect(createCommit({ weeklyPlanId: 'p1', title: 'Test' })).rejects.toThrow('DRAFT')
    })

    it('creates a commit with correct priority appended at end', async () => {
      mockAuth.mockResolvedValue(mockSession)
      mockFindFirstPlan.mockResolvedValue({
        id: 'p1',
        userId: 'u1',
        status: 'draft',
        commits: [
          { id: 'c1', priority: 1 },
          { id: 'c2', priority: 2 },
        ],
      } as any)
      const mockReturning = vi.fn().mockResolvedValue([{ id: 'c3', title: 'New Commit', priority: 3 }])
      const mockValues = vi.fn().mockReturnValue({ returning: mockReturning })
      const mockInsert = vi.fn().mockReturnValue({ values: mockValues })
      ;(db.insert as any) = mockInsert

      const result = await createCommit({ weeklyPlanId: 'p1', title: 'New Commit' })
      expect(result).toEqual({ id: 'c3', title: 'New Commit', priority: 3 })
      expect(mockValues).toHaveBeenCalledWith(
        expect.objectContaining({
          weeklyPlanId: 'p1',
          title: 'New Commit',
          priority: 3,
        })
      )
    })

    it('creates a commit with priority 1 when plan has no existing commits', async () => {
      mockAuth.mockResolvedValue(mockSession)
      mockFindFirstPlan.mockResolvedValue({
        id: 'p1',
        userId: 'u1',
        status: 'draft',
        commits: [],
      } as any)
      const mockReturning = vi.fn().mockResolvedValue([{ id: 'c1', title: 'First Commit', priority: 1 }])
      const mockValues = vi.fn().mockReturnValue({ returning: mockReturning })
      const mockInsert = vi.fn().mockReturnValue({ values: mockValues })
      ;(db.insert as any) = mockInsert

      const result = await createCommit({ weeklyPlanId: 'p1', title: 'First Commit' })
      expect(result).toEqual({ id: 'c1', title: 'First Commit', priority: 1 })
      expect(mockValues).toHaveBeenCalledWith(
        expect.objectContaining({
          priority: 1,
        })
      )
    })

    it('uses default chess category and effort size when not provided', async () => {
      mockAuth.mockResolvedValue(mockSession)
      mockFindFirstPlan.mockResolvedValue({
        id: 'p1',
        userId: 'u1',
        status: 'draft',
        commits: [],
      } as any)
      const mockReturning = vi.fn().mockResolvedValue([{ id: 'c1', title: 'Test', chessCategory: 'operational', effortSize: 'M' }])
      const mockValues = vi.fn().mockReturnValue({ returning: mockReturning })
      const mockInsert = vi.fn().mockReturnValue({ values: mockValues })
      ;(db.insert as any) = mockInsert

      await createCommit({ weeklyPlanId: 'p1', title: 'Test' })
      expect(mockValues).toHaveBeenCalledWith(
        expect.objectContaining({
          chessCategory: 'operational',
          effortSize: 'M',
        })
      )
    })
  })

  describe('updateCommit', () => {
    it('throws Unauthorized when no session', async () => {
      mockAuth.mockResolvedValue(null as any)
      await expect(updateCommit('c1', { title: 'Updated' })).rejects.toThrow('Unauthorized')
    })

    it('throws when commit is not found', async () => {
      mockAuth.mockResolvedValue(mockSession)
      mockFindFirstCommit.mockResolvedValue(undefined as any)
      await expect(updateCommit('c1', { title: 'Updated' })).rejects.toThrow('Commit not found')
    })

    it('throws Forbidden when user does not own the plan', async () => {
      mockAuth.mockResolvedValue(mockSession)
      mockFindFirstCommit.mockResolvedValue({
        id: 'c1',
        weeklyPlan: { id: 'p1', userId: 'other-user', status: 'draft' },
      } as any)
      await expect(updateCommit('c1', { title: 'Updated' })).rejects.toThrow('Forbidden')
    })

    it('throws when plan is not DRAFT', async () => {
      mockAuth.mockResolvedValue(mockSession)
      mockFindFirstCommit.mockResolvedValue({
        id: 'c1',
        weeklyPlan: { id: 'p1', userId: 'u1', status: 'locked' },
      } as any)
      await expect(updateCommit('c1', { title: 'Updated' })).rejects.toThrow('DRAFT')
    })

    it('throws when plan is RECONCILING', async () => {
      mockAuth.mockResolvedValue(mockSession)
      mockFindFirstCommit.mockResolvedValue({
        id: 'c1',
        weeklyPlan: { id: 'p1', userId: 'u1', status: 'reconciling' },
      } as any)
      await expect(updateCommit('c1', { title: 'Updated' })).rejects.toThrow('DRAFT')
    })

    it('updates a commit in DRAFT state', async () => {
      mockAuth.mockResolvedValue(mockSession)
      mockFindFirstCommit.mockResolvedValue({
        id: 'c1',
        weeklyPlan: { id: 'p1', userId: 'u1', status: 'draft' },
      } as any)
      const mockReturning = vi.fn().mockResolvedValue([{ id: 'c1', title: 'Updated' }])
      const mockWhere = vi.fn().mockReturnValue({ returning: mockReturning })
      const mockSet = vi.fn().mockReturnValue({ where: mockWhere })
      const mockUpdate = vi.fn().mockReturnValue({ set: mockSet })
      ;(db.update as any) = mockUpdate

      const result = await updateCommit('c1', { title: 'Updated' })
      expect(result).toEqual({ id: 'c1', title: 'Updated' })
    })
  })

  describe('deleteCommit', () => {
    it('throws Unauthorized when no session', async () => {
      mockAuth.mockResolvedValue(null as any)
      await expect(deleteCommit('c1')).rejects.toThrow('Unauthorized')
    })

    it('throws when commit is not found', async () => {
      mockAuth.mockResolvedValue(mockSession)
      mockFindFirstCommit.mockResolvedValue(undefined as any)
      await expect(deleteCommit('c1')).rejects.toThrow('Commit not found')
    })

    it('throws Forbidden when user does not own the plan', async () => {
      mockAuth.mockResolvedValue(mockSession)
      mockFindFirstCommit.mockResolvedValue({
        id: 'c1',
        weeklyPlan: { id: 'p1', userId: 'other-user', status: 'draft' },
      } as any)
      await expect(deleteCommit('c1')).rejects.toThrow('Forbidden')
    })

    it('throws when plan is not DRAFT', async () => {
      mockAuth.mockResolvedValue(mockSession)
      mockFindFirstCommit.mockResolvedValue({
        id: 'c1',
        weeklyPlan: { id: 'p1', userId: 'u1', status: 'locked' },
      } as any)
      await expect(deleteCommit('c1')).rejects.toThrow('DRAFT')
    })

    it('throws when plan is RECONCILING', async () => {
      mockAuth.mockResolvedValue(mockSession)
      mockFindFirstCommit.mockResolvedValue({
        id: 'c1',
        weeklyPlan: { id: 'p1', userId: 'u1', status: 'reconciling' },
      } as any)
      await expect(deleteCommit('c1')).rejects.toThrow('DRAFT')
    })

    it('throws when plan is RECONCILED', async () => {
      mockAuth.mockResolvedValue(mockSession)
      mockFindFirstCommit.mockResolvedValue({
        id: 'c1',
        weeklyPlan: { id: 'p1', userId: 'u1', status: 'reconciled' },
      } as any)
      await expect(deleteCommit('c1')).rejects.toThrow('DRAFT')
    })

    it('deletes a commit in DRAFT state', async () => {
      mockAuth.mockResolvedValue(mockSession)
      mockFindFirstCommit.mockResolvedValue({
        id: 'c1',
        weeklyPlan: { id: 'p1', userId: 'u1', status: 'draft' },
      } as any)
      const mockWhere = vi.fn().mockResolvedValue(undefined)
      const mockDelete = vi.fn().mockReturnValue({ where: mockWhere })
      ;(db.delete as any) = mockDelete

      await expect(deleteCommit('c1')).resolves.toBeUndefined()
    })
  })

  describe('reorderCommits', () => {
    it('throws Unauthorized when no session', async () => {
      mockAuth.mockResolvedValue(null as any)
      await expect(reorderCommits('p1', ['c1', 'c2'])).rejects.toThrow('Unauthorized')
    })

    it('throws when plan is not found', async () => {
      mockAuth.mockResolvedValue(mockSession)
      mockFindFirstPlan.mockResolvedValue(undefined as any)
      await expect(reorderCommits('p1', ['c1', 'c2'])).rejects.toThrow('Plan not found')
    })

    it('throws Forbidden when user does not own the plan', async () => {
      mockAuth.mockResolvedValue(mockSession)
      mockFindFirstPlan.mockResolvedValue({ id: 'p1', userId: 'other-user', status: 'draft' } as any)
      await expect(reorderCommits('p1', ['c1', 'c2'])).rejects.toThrow('Forbidden')
    })

    it('throws when plan is not DRAFT', async () => {
      mockAuth.mockResolvedValue(mockSession)
      mockFindFirstPlan.mockResolvedValue({ id: 'p1', userId: 'u1', status: 'locked' } as any)
      await expect(reorderCommits('p1', ['c1', 'c2'])).rejects.toThrow('DRAFT')
    })

    it('updates priorities in order for DRAFT plan', async () => {
      mockAuth.mockResolvedValue(mockSession)
      mockFindFirstPlan.mockResolvedValue({ id: 'p1', userId: 'u1', status: 'draft' } as any)
      const mockWhere = vi.fn().mockResolvedValue(undefined)
      const mockSet = vi.fn().mockReturnValue({ where: mockWhere })
      const mockUpdate = vi.fn().mockReturnValue({ set: mockSet })
      ;(db.update as any) = mockUpdate

      await reorderCommits('p1', ['c2', 'c1', 'c3'])

      // Should have been called 3 times (once per commit)
      expect(mockUpdate).toHaveBeenCalledTimes(3)
      // First call sets priority to 1
      expect(mockSet).toHaveBeenNthCalledWith(1,
        expect.objectContaining({ priority: 1 })
      )
      // Second call sets priority to 2
      expect(mockSet).toHaveBeenNthCalledWith(2,
        expect.objectContaining({ priority: 2 })
      )
      // Third call sets priority to 3
      expect(mockSet).toHaveBeenNthCalledWith(3,
        expect.objectContaining({ priority: 3 })
      )
    })
  })

  describe('reconcileCommit', () => {
    it('throws Unauthorized when no session', async () => {
      mockAuth.mockResolvedValue(null as any)
      await expect(reconcileCommit('c1', { reconciliationStatus: 'done' })).rejects.toThrow('Unauthorized')
    })

    it('throws when commit is not found', async () => {
      mockAuth.mockResolvedValue(mockSession)
      mockFindFirstCommit.mockResolvedValue(undefined as any)
      await expect(reconcileCommit('c1', { reconciliationStatus: 'done' })).rejects.toThrow('Commit not found')
    })

    it('throws Forbidden when user does not own the plan', async () => {
      mockAuth.mockResolvedValue(mockSession)
      mockFindFirstCommit.mockResolvedValue({
        id: 'c1',
        weeklyPlan: { id: 'p1', userId: 'other-user', status: 'reconciling' },
      } as any)
      await expect(reconcileCommit('c1', { reconciliationStatus: 'done' })).rejects.toThrow('Forbidden')
    })

    it('throws when plan is not RECONCILING', async () => {
      mockAuth.mockResolvedValue(mockSession)
      mockFindFirstCommit.mockResolvedValue({
        id: 'c1',
        weeklyPlan: { id: 'p1', userId: 'u1', status: 'draft' },
      } as any)
      await expect(reconcileCommit('c1', { reconciliationStatus: 'done' })).rejects.toThrow('RECONCILING')
    })

    it('throws when plan is LOCKED', async () => {
      mockAuth.mockResolvedValue(mockSession)
      mockFindFirstCommit.mockResolvedValue({
        id: 'c1',
        weeklyPlan: { id: 'p1', userId: 'u1', status: 'locked' },
      } as any)
      await expect(reconcileCommit('c1', { reconciliationStatus: 'done' })).rejects.toThrow('RECONCILING')
    })

    it('throws when plan is RECONCILED', async () => {
      mockAuth.mockResolvedValue(mockSession)
      mockFindFirstCommit.mockResolvedValue({
        id: 'c1',
        weeklyPlan: { id: 'p1', userId: 'u1', status: 'reconciled' },
      } as any)
      await expect(reconcileCommit('c1', { reconciliationStatus: 'done' })).rejects.toThrow('RECONCILING')
    })

    it('updates reconciliation status in RECONCILING state', async () => {
      mockAuth.mockResolvedValue(mockSession)
      mockFindFirstCommit.mockResolvedValue({
        id: 'c1',
        weeklyPlan: { id: 'p1', userId: 'u1', status: 'reconciling' },
      } as any)
      const mockReturning = vi.fn().mockResolvedValue([{
        id: 'c1',
        reconciliationStatus: 'done',
        reconciliationNotes: 'Completed on time',
        carryForward: false,
      }])
      const mockWhere = vi.fn().mockReturnValue({ returning: mockReturning })
      const mockSet = vi.fn().mockReturnValue({ where: mockWhere })
      const mockUpdate = vi.fn().mockReturnValue({ set: mockSet })
      ;(db.update as any) = mockUpdate

      const result = await reconcileCommit('c1', {
        reconciliationStatus: 'done',
        reconciliationNotes: 'Completed on time',
      })
      expect(result).toEqual({
        id: 'c1',
        reconciliationStatus: 'done',
        reconciliationNotes: 'Completed on time',
        carryForward: false,
      })
    })

    it('correctly sets carry forward flag', async () => {
      mockAuth.mockResolvedValue(mockSession)
      mockFindFirstCommit.mockResolvedValue({
        id: 'c1',
        weeklyPlan: { id: 'p1', userId: 'u1', status: 'reconciling' },
      } as any)
      const mockReturning = vi.fn().mockResolvedValue([{
        id: 'c1',
        reconciliationStatus: 'not_done',
        carryForward: true,
      }])
      const mockWhere = vi.fn().mockReturnValue({ returning: mockReturning })
      const mockSet = vi.fn().mockReturnValue({ where: mockWhere })
      const mockUpdate = vi.fn().mockReturnValue({ set: mockSet })
      ;(db.update as any) = mockUpdate

      const result = await reconcileCommit('c1', {
        reconciliationStatus: 'not_done',
        carryForward: true,
      })
      expect(result.carryForward).toBe(true)
      expect(mockSet).toHaveBeenCalledWith(
        expect.objectContaining({
          reconciliationStatus: 'not_done',
          carryForward: true,
        })
      )
    })

    it('defaults carryForward to false when not provided', async () => {
      mockAuth.mockResolvedValue(mockSession)
      mockFindFirstCommit.mockResolvedValue({
        id: 'c1',
        weeklyPlan: { id: 'p1', userId: 'u1', status: 'reconciling' },
      } as any)
      const mockReturning = vi.fn().mockResolvedValue([{
        id: 'c1',
        reconciliationStatus: 'partial',
        carryForward: false,
      }])
      const mockWhere = vi.fn().mockReturnValue({ returning: mockReturning })
      const mockSet = vi.fn().mockReturnValue({ where: mockWhere })
      const mockUpdate = vi.fn().mockReturnValue({ set: mockSet })
      ;(db.update as any) = mockUpdate

      await reconcileCommit('c1', { reconciliationStatus: 'partial' })
      expect(mockSet).toHaveBeenCalledWith(
        expect.objectContaining({
          carryForward: false,
        })
      )
    })
  })
})
