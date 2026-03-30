import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'

vi.mock('next/navigation', () => ({
  usePathname: () => '/plan',
  useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }),
}))

import { PlanCategoryGroup } from '@/components/plan/plan-category-group'
import { PlanCommitRow } from '@/components/plan/plan-commit-row'

const mockCommit = {
  id: 'c1',
  title: 'Implement authentication flow',
  description: null as string | null,
  priority: 1,
  effortSize: 'L' as const,
  chessCategory: 'strategic' as const,
  carriedForwardFromId: null as string | null,
  carriedForwardFrom: null as { weeklyPlanSummary?: { weekStartDate: string } | null } | null,
  outcome: {
    id: 'o1',
    name: 'Launch SSO by Q2',
    definingObjective: {
      id: 'do1',
      name: 'Platform Expansion',
      rallyCry: { id: 'rc1', name: 'Revenue Growth' },
    },
  },
}

describe('PlanCommitRow', () => {
  it('renders priority badge', () => {
    render(<PlanCommitRow commit={mockCommit} />)
    expect(screen.getByText('P1')).toBeInTheDocument()
  })

  it('renders title', () => {
    render(<PlanCommitRow commit={mockCommit} />)
    expect(screen.getByText('Implement authentication flow')).toBeInTheDocument()
  })

  it('renders RCDO breadcrumb', () => {
    render(<PlanCommitRow commit={mockCommit} />)
    expect(screen.getByText(/Revenue Growth/)).toBeInTheDocument()
  })

  it('renders effort badge', () => {
    render(<PlanCommitRow commit={mockCommit} />)
    expect(screen.getByText('L')).toBeInTheDocument()
  })
})

describe('PlanCategoryGroup', () => {
  it('renders category header with count', () => {
    render(
      <PlanCategoryGroup
        category="strategic"
        commits={[mockCommit]}
      />
    )
    expect(screen.getByText('Strategic')).toBeInTheDocument()
    expect(screen.getByText('1 commit')).toBeInTheDocument()
  })

  it('renders commits in the group', () => {
    render(
      <PlanCategoryGroup
        category="strategic"
        commits={[mockCommit]}
      />
    )
    expect(screen.getByText('Implement authentication flow')).toBeInTheDocument()
  })
})
