import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'

vi.mock('next/navigation', () => ({
  usePathname: () => '/manager',
  useRouter: () => ({ push: vi.fn() }),
}))

import { StatCard } from '@/components/manager/stat-card'
import { TeamMemberRow } from '@/components/manager/team-member-row'
import { TeamTable } from '@/components/manager/team-table'

describe('StatCard', () => {
  it('renders label and value', () => {
    render(<StatCard label="Total Commits" value="12" />)
    expect(screen.getByText('Total Commits')).toBeInTheDocument()
    expect(screen.getByText('12')).toBeInTheDocument()
  })
})

describe('TeamMemberRow', () => {
  it('renders avatar with name', () => {
    render(
      <table><tbody>
        <TeamMemberRow
          member={{
            userId: 'u1',
            name: 'Alex Johnson',
            role: 'member',
            status: 'reconciled',
            commitCount: 4,
            alignmentPercentage: 100,
            completionPercentage: 90,
          }}
        />
      </tbody></table>
    )
    expect(screen.getByText('Alex Johnson')).toBeInTheDocument()
  })

  it('renders status badge', () => {
    render(
      <table><tbody>
        <TeamMemberRow
          member={{
            userId: 'u1',
            name: 'Alex Johnson',
            role: 'member',
            status: 'reconciled',
            commitCount: 4,
            alignmentPercentage: 100,
            completionPercentage: 90,
          }}
        />
      </tbody></table>
    )
    expect(screen.getByText('RECONCILED')).toBeInTheDocument()
  })

  it('renders commit count', () => {
    render(
      <table><tbody>
        <TeamMemberRow
          member={{
            userId: 'u1',
            name: 'Alex Johnson',
            role: 'member',
            status: 'reconciled',
            commitCount: 4,
            alignmentPercentage: 100,
            completionPercentage: 90,
          }}
        />
      </tbody></table>
    )
    expect(screen.getByText('4')).toBeInTheDocument()
  })
})

describe('TeamTable', () => {
  it('renders header and member rows', () => {
    const members = [
      { userId: 'u1', name: 'Alex', role: 'member', status: 'reconciled', commitCount: 4, alignmentPercentage: 100, completionPercentage: 90 },
      { userId: 'u2', name: 'Sarah', role: 'member', status: 'locked', commitCount: 3, alignmentPercentage: 100, completionPercentage: 0 },
    ]
    render(<TeamTable members={members} />)
    expect(screen.getByText('Team Member')).toBeInTheDocument()
    expect(screen.getByText('Alex')).toBeInTheDocument()
    expect(screen.getByText('Sarah')).toBeInTheDocument()
  })
})
