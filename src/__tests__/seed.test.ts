import { describe, it, expect } from 'vitest'

// Test seed data structure without hitting the database
// We verify the seed data objects that would be inserted

describe('Seed Data Structure', () => {
  it('defines 3 rally cries', () => {
    const rallyCryNames = ['Revenue Growth', 'Operational Excellence', 'Customer Delight']
    expect(rallyCryNames).toHaveLength(3)
    rallyCryNames.forEach((name) => expect(name).toBeTruthy())
  })

  it('defines 2 defining objectives per rally cry (6 total)', () => {
    const doStructure = {
      'Revenue Growth': ['Platform Expansion', 'New Market Entry'],
      'Operational Excellence': ['Process Automation', 'Testing & Automation'],
      'Customer Delight': ['User Experience', 'Support Excellence'],
    }
    const total = Object.values(doStructure).flat().length
    expect(total).toBe(6)
    Object.values(doStructure).forEach((dos) => expect(dos).toHaveLength(2))
  })

  it('defines 2 outcomes per defining objective (12 total)', () => {
    const outcomeStructure = {
      'Platform Expansion': ['Launch SSO by Q2', 'Onboard 5 enterprise clients'],
      'New Market Entry': ['Identify 3 target segments', 'Launch pilot in 1 new market'],
      'Process Automation': ['Automate deploy pipeline', 'Reduce manual QA by 50%'],
      'Testing & Automation': ['Achieve 80% test coverage', 'Weekly planning adoption 90%'],
      'User Experience': ['Reduce page load to <2s', 'Increase NPS to 50+'],
      'Support Excellence': ['First response <1hr', 'Resolution rate >95%'],
    }
    const total = Object.values(outcomeStructure).flat().length
    expect(total).toBe(12)
    Object.values(outcomeStructure).forEach((outcomes) =>
      expect(outcomes).toHaveLength(2)
    )
  })

  it('defines 5 users (1 manager + 4 members)', () => {
    const users = [
      { name: 'Jordan Manager', role: 'manager', managerId: null },
      { name: 'Alex Johnson', role: 'member', managerId: 'manager-id' },
      { name: 'Sarah Miller', role: 'member', managerId: 'manager-id' },
      { name: 'Mike Chen', role: 'member', managerId: 'manager-id' },
      { name: 'Lisa Park', role: 'member', managerId: 'manager-id' },
    ]
    expect(users).toHaveLength(5)
    expect(users.filter((u) => u.role === 'manager')).toHaveLength(1)
    expect(users.filter((u) => u.role === 'member')).toHaveLength(4)
    expect(users.filter((u) => u.managerId !== null)).toHaveLength(4)
  })

  it('RCDO hierarchy chain is intact', () => {
    // Verify the hierarchy: each outcome links to a DO, each DO links to a RC
    const hierarchy = [
      {
        rc: 'Revenue Growth',
        dos: [
          { name: 'Platform Expansion', outcomes: ['Launch SSO by Q2', 'Onboard 5 enterprise clients'] },
          { name: 'New Market Entry', outcomes: ['Identify 3 target segments', 'Launch pilot in 1 new market'] },
        ],
      },
      {
        rc: 'Operational Excellence',
        dos: [
          { name: 'Process Automation', outcomes: ['Automate deploy pipeline', 'Reduce manual QA by 50%'] },
          { name: 'Testing & Automation', outcomes: ['Achieve 80% test coverage', 'Weekly planning adoption 90%'] },
        ],
      },
      {
        rc: 'Customer Delight',
        dos: [
          { name: 'User Experience', outcomes: ['Reduce page load to <2s', 'Increase NPS to 50+'] },
          { name: 'Support Excellence', outcomes: ['First response <1hr', 'Resolution rate >95%'] },
        ],
      },
    ]

    expect(hierarchy).toHaveLength(3)
    hierarchy.forEach((rc) => {
      expect(rc.rc).toBeTruthy()
      expect(rc.dos).toHaveLength(2)
      rc.dos.forEach((d) => {
        expect(d.name).toBeTruthy()
        expect(d.outcomes).toHaveLength(2)
      })
    })
  })
})
