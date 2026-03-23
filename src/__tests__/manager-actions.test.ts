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
      users: { findFirst: vi.fn(), findMany: vi.fn() },
      weeklyPlans: { findFirst: vi.fn(), findMany: vi.fn() },
      rallyCries: { findMany: vi.fn() },
    },
  },
}))

import { getTeamDashboard, getTeamMemberDetail } from '@/actions/manager'
import { resolveSession } from '@/lib/auth'
import { db } from '@/lib/db'

const mockAuth = vi.mocked(resolveSession)

describe('Manager Server Actions', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    // Default mock for rallyCries - used by getTeamDashboard's RCDO distribution
    vi.mocked(db.query.rallyCries.findMany).mockResolvedValue([
      { id: 'rc1', name: 'Revenue Growth', isActive: true, sortOrder: 1 },
      { id: 'rc2', name: 'Operational Excellence', isActive: true, sortOrder: 2 },
    ] as any)
  })

  describe('getTeamDashboard', () => {
    it('throws Unauthorized when no session', async () => {
      mockAuth.mockResolvedValue(null as any)
      await expect(getTeamDashboard('2026-03-16')).rejects.toThrow('Unauthorized')
    })

    it('throws Unauthorized when session has no user', async () => {
      mockAuth.mockResolvedValue({} as any)
      await expect(getTeamDashboard('2026-03-16')).rejects.toThrow('Unauthorized')
    })

    it('throws Forbidden when role is member', async () => {
      mockAuth.mockResolvedValue({
        user: { id: 'u1', role: 'member', name: 'Test', email: 't@e.com' },
      } as any)
      await expect(getTeamDashboard('2026-03-16')).rejects.toThrow('Forbidden')
    })

    it('returns dashboard data for manager with correct aggregate stats', async () => {
      mockAuth.mockResolvedValue({
        user: { id: 'm1', role: 'manager', name: 'Manager', email: 'm@e.com' },
      } as any)

      vi.mocked(db.query.users.findMany).mockResolvedValue([
        { id: 'u1', name: 'Alex', role: 'member' },
        { id: 'u2', name: 'Sarah', role: 'member' },
      ] as any)

      vi.mocked(db.query.weeklyPlans.findMany).mockResolvedValue([
        {
          id: 'p1',
          userId: 'u1',
          status: 'reconciled',
          weekStartDate: '2026-03-16',
          commits: [
            { id: 'c1', outcomeId: 'o1', reconciliationStatus: 'done', carryForward: false },
            { id: 'c2', outcomeId: 'o2', reconciliationStatus: 'done', carryForward: false },
          ],
        },
        {
          id: 'p2',
          userId: 'u2',
          status: 'locked',
          weekStartDate: '2026-03-16',
          commits: [
            { id: 'c3', outcomeId: 'o3', reconciliationStatus: null, carryForward: false },
          ],
        },
      ] as any)

      const result = await getTeamDashboard('2026-03-16')

      expect(result.weekStartDate).toBe('2026-03-16')
      expect(result.totalCommits).toBe(3)
      expect(result.rcdoAlignedPercentage).toBe(100) // 3/3 have outcomeId
      expect(result.completedPercentage).toBe(67) // 2/3 done
      expect(result.carryForwardCount).toBe(0)
      expect(result.members).toHaveLength(2)
    })

    it('returns correct per-member summary data', async () => {
      mockAuth.mockResolvedValue({
        user: { id: 'm1', role: 'manager', name: 'Manager', email: 'm@e.com' },
      } as any)

      vi.mocked(db.query.users.findMany).mockResolvedValue([
        { id: 'u1', name: 'Alex', role: 'member' },
      ] as any)

      vi.mocked(db.query.weeklyPlans.findMany).mockResolvedValue([
        {
          id: 'p1',
          userId: 'u1',
          status: 'reconciled',
          weekStartDate: '2026-03-16',
          commits: [
            { id: 'c1', outcomeId: 'o1', reconciliationStatus: 'done', carryForward: false },
            { id: 'c2', outcomeId: null, reconciliationStatus: 'partial', carryForward: true },
          ],
        },
      ] as any)

      const result = await getTeamDashboard('2026-03-16')
      const member = result.members[0]

      expect(member.userId).toBe('u1')
      expect(member.name).toBe('Alex')
      expect(member.status).toBe('reconciled')
      expect(member.commitCount).toBe(2)
      expect(member.alignmentPercentage).toBe(50) // 1/2 have outcomeId
      expect(member.completionPercentage).toBe(50) // 1/2 done
    })

    it('returns no_plan status for members without a plan', async () => {
      mockAuth.mockResolvedValue({
        user: { id: 'm1', role: 'manager', name: 'Manager', email: 'm@e.com' },
      } as any)

      vi.mocked(db.query.users.findMany).mockResolvedValue([
        { id: 'u1', name: 'Alex', role: 'member' },
      ] as any)

      vi.mocked(db.query.weeklyPlans.findMany).mockResolvedValue([] as any)

      const result = await getTeamDashboard('2026-03-16')
      const member = result.members[0]

      expect(member.status).toBe('no_plan')
      expect(member.commitCount).toBe(0)
      expect(member.alignmentPercentage).toBe(0)
      expect(member.completionPercentage).toBe(0)
    })

    it('correctly counts carry forward items', async () => {
      mockAuth.mockResolvedValue({
        user: { id: 'm1', role: 'manager', name: 'Manager', email: 'm@e.com' },
      } as any)

      vi.mocked(db.query.users.findMany).mockResolvedValue([
        { id: 'u1', name: 'Alex', role: 'member' },
      ] as any)

      vi.mocked(db.query.weeklyPlans.findMany).mockResolvedValue([
        {
          id: 'p1',
          userId: 'u1',
          status: 'reconciled',
          weekStartDate: '2026-03-16',
          commits: [
            { id: 'c1', outcomeId: 'o1', reconciliationStatus: 'done', carryForward: false },
            { id: 'c2', outcomeId: 'o2', reconciliationStatus: 'not_done', carryForward: true },
            { id: 'c3', outcomeId: null, reconciliationStatus: 'partial', carryForward: true },
          ],
        },
      ] as any)

      const result = await getTeamDashboard('2026-03-16')
      expect(result.carryForwardCount).toBe(2)
    })
  })

  describe('getTeamMemberDetail', () => {
    it('throws Unauthorized when no session', async () => {
      mockAuth.mockResolvedValue(null as any)
      await expect(getTeamMemberDetail('u1')).rejects.toThrow('Unauthorized')
    })

    it('throws Unauthorized when session has no user', async () => {
      mockAuth.mockResolvedValue({} as any)
      await expect(getTeamMemberDetail('u1')).rejects.toThrow('Unauthorized')
    })

    it('throws Forbidden when role is member', async () => {
      mockAuth.mockResolvedValue({
        user: { id: 'u1', role: 'member', name: 'Test', email: 't@e.com' },
      } as any)
      await expect(getTeamMemberDetail('u1')).rejects.toThrow('Forbidden')
    })

    it('throws User not found when user does not exist', async () => {
      mockAuth.mockResolvedValue({
        user: { id: 'm1', role: 'manager', name: 'Manager', email: 'm@e.com' },
      } as any)

      vi.mocked(db.query.users.findFirst).mockResolvedValue(undefined as any)

      await expect(getTeamMemberDetail('nonexistent')).rejects.toThrow('User not found')
    })

    it('returns member detail with user info, current week, and history', async () => {
      mockAuth.mockResolvedValue({
        user: { id: 'm1', role: 'manager', name: 'Manager', email: 'm@e.com' },
      } as any)

      vi.mocked(db.query.users.findFirst).mockResolvedValue({
        id: 'u1',
        name: 'Alex',
        role: 'member',
        managerId: 'm1',
      } as any)

      vi.mocked(db.query.weeklyPlans.findMany).mockResolvedValue([
        {
          id: 'p1',
          userId: 'u1',
          status: 'draft',
          weekStartDate: '2026-03-16',
          commits: [
            {
              id: 'c1',
              title: 'Write tests',
              outcomeId: 'o1',
              reconciliationStatus: null,
              carryForward: false,
              outcome: {
                id: 'o1',
                name: 'Launch SSO',
                definingObjective: {
                  id: 'do1',
                  name: 'Platform Expansion',
                  rallyCry: { id: 'rc1', name: 'Revenue Growth' },
                },
              },
            },
          ],
        },
        {
          id: 'p2',
          userId: 'u1',
          status: 'reconciled',
          weekStartDate: '2026-03-09',
          commits: [
            {
              id: 'c2',
              title: 'Deploy API',
              outcomeId: 'o1',
              reconciliationStatus: 'done',
              carryForward: false,
            },
            {
              id: 'c3',
              title: 'Fix bugs',
              outcomeId: null,
              reconciliationStatus: 'partial',
              carryForward: true,
            },
          ],
        },
      ] as any)

      const result = await getTeamMemberDetail('u1')

      // User info
      expect(result.user).toEqual({ id: 'u1', name: 'Alex', role: 'member' })

      // Current week is the first plan (most recent)
      expect(result.currentWeek).toBeDefined()
      expect(result.currentWeek!.id).toBe('p1')
      expect(result.currentWeek!.commits).toHaveLength(1)

      // History includes both plans with computed values
      expect(result.history).toHaveLength(2)
      expect(result.history[0].weekStartDate).toBe('2026-03-16')
      expect(result.history[0].commitCount).toBe(1)
      expect(result.history[1].weekStartDate).toBe('2026-03-09')
      expect(result.history[1].commitCount).toBe(2)
      expect(result.history[1].completionPercentage).toBe(50) // 1/2 done
      expect(result.history[1].alignmentPercentage).toBe(50) // 1/2 aligned
      expect(result.history[1].carryForwardCount).toBe(1)
    })

    it('returns null currentWeek when member has no plans', async () => {
      mockAuth.mockResolvedValue({
        user: { id: 'm1', role: 'manager', name: 'Manager', email: 'm@e.com' },
      } as any)

      vi.mocked(db.query.users.findFirst).mockResolvedValue({
        id: 'u1',
        name: 'Alex',
        role: 'member',
        managerId: 'm1',
      } as any)

      vi.mocked(db.query.weeklyPlans.findMany).mockResolvedValue([] as any)

      const result = await getTeamMemberDetail('u1')
      expect(result.currentWeek).toBeNull()
      expect(result.history).toHaveLength(0)
    })
  })
})
