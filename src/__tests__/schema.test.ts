import { describe, it, expect } from 'vitest'
import {
  userRoleEnum,
  weekStatusEnum,
  chessCategoryEnum,
  effortSizeEnum,
  reconciliationStatusEnum,
  users,
  rallyCries,
  definingObjectives,
  outcomes,
  weeklyPlans,
  weeklyCommits,
  usersRelations,
  rallyCriesRelations,
  definingObjectivesRelations,
  outcomesRelations,
  weeklyPlansRelations,
  weeklyCommitsRelations,
} from '@/lib/db/schema'

describe('Database Schema', () => {
  describe('Enums', () => {
    it('userRoleEnum has correct values', () => {
      expect(userRoleEnum.enumValues).toEqual(['member', 'manager', 'admin'])
    })

    it('weekStatusEnum has correct values', () => {
      expect(weekStatusEnum.enumValues).toEqual(['draft', 'locked', 'reconciling', 'reconciled'])
    })

    it('chessCategoryEnum has correct values', () => {
      expect(chessCategoryEnum.enumValues).toEqual(['strategic', 'operational', 'development'])
    })

    it('effortSizeEnum has correct values', () => {
      expect(effortSizeEnum.enumValues).toEqual(['S', 'M', 'L'])
    })

    it('reconciliationStatusEnum has correct values', () => {
      expect(reconciliationStatusEnum.enumValues).toEqual(['done', 'partial', 'not_done'])
    })
  })

  describe('Tables', () => {
    it('users table is defined', () => {
      expect(users).toBeDefined()
    })

    it('rallyCries table is defined', () => {
      expect(rallyCries).toBeDefined()
    })

    it('definingObjectives table is defined', () => {
      expect(definingObjectives).toBeDefined()
    })

    it('outcomes table is defined', () => {
      expect(outcomes).toBeDefined()
    })

    it('weeklyPlans table is defined', () => {
      expect(weeklyPlans).toBeDefined()
    })

    it('weeklyCommits table is defined', () => {
      expect(weeklyCommits).toBeDefined()
    })
  })

  describe('Relations', () => {
    it('usersRelations is defined', () => {
      expect(usersRelations).toBeDefined()
    })

    it('rallyCriesRelations is defined', () => {
      expect(rallyCriesRelations).toBeDefined()
    })

    it('definingObjectivesRelations is defined', () => {
      expect(definingObjectivesRelations).toBeDefined()
    })

    it('outcomesRelations is defined', () => {
      expect(outcomesRelations).toBeDefined()
    })

    it('weeklyPlansRelations is defined', () => {
      expect(weeklyPlansRelations).toBeDefined()
    })

    it('weeklyCommitsRelations is defined', () => {
      expect(weeklyCommitsRelations).toBeDefined()
    })
  })
})
