import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'

vi.mock('next/navigation', () => ({
  usePathname: () => '/commits',
  useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }),
}))

import { CommitCard } from '@/components/commits/commit-card'
import { CommitList } from '@/components/commits/commit-list'

const mockCommit = {
  id: 'c1',
  title: 'Implement authentication flow for PA host app',
  description: 'Build NextAuth v5 integration with SSO provider',
  chessCategory: 'strategic' as const,
  priority: 1,
  effortSize: 'L' as const,
  reconciliationStatus: null,
  reconciliationNotes: null,
  carryForward: false,
  carriedForwardFromId: null,
  outcome: {
    id: 'o1',
    name: 'Launch SSO by Q2',
    definingObjective: {
      id: 'do1',
      name: 'Platform Expansion',
      rallyCry: {
        id: 'rc1',
        name: 'Revenue Growth',
      },
    },
  },
}

const mockCommitNoOutcome = {
  ...mockCommit,
  id: 'c2',
  title: 'Write integration tests',
  outcome: null,
  priority: 2,
  chessCategory: 'development' as const,
  effortSize: 'M' as const,
}

describe('CommitCard', () => {
  it('renders priority badge', () => {
    render(<CommitCard commit={mockCommit} isDraft={true} onEdit={() => {}} />)
    expect(screen.getByText('P1')).toBeInTheDocument()
  })

  it('renders title', () => {
    render(<CommitCard commit={mockCommit} isDraft={true} onEdit={() => {}} />)
    expect(screen.getByText('Implement authentication flow for PA host app')).toBeInTheDocument()
  })

  it('renders chess category tag', () => {
    render(<CommitCard commit={mockCommit} isDraft={true} onEdit={() => {}} />)
    expect(screen.getByText('Strategic')).toBeInTheDocument()
  })

  it('renders effort badge', () => {
    render(<CommitCard commit={mockCommit} isDraft={true} onEdit={() => {}} />)
    expect(screen.getByText('L')).toBeInTheDocument()
  })

  it('renders RCDO breadcrumb when outcome is linked', () => {
    render(<CommitCard commit={mockCommit} isDraft={true} onEdit={() => {}} />)
    expect(screen.getByText(/Revenue Growth/)).toBeInTheDocument()
    expect(screen.getByText(/Platform Expansion/)).toBeInTheDocument()
    expect(screen.getByText(/Launch SSO by Q2/)).toBeInTheDocument()
  })
})

describe('CommitList', () => {
  it('renders multiple commit cards', () => {
    render(
      <CommitList
        commits={[mockCommit, mockCommitNoOutcome]}
        isDraft={true}
        onEditCommit={() => {}}
      />
    )
    expect(screen.getByText('Implement authentication flow for PA host app')).toBeInTheDocument()
    expect(screen.getByText('Write integration tests')).toBeInTheDocument()
  })

  it('shows empty state when no commits', () => {
    render(
      <CommitList
        commits={[]}
        isDraft={true}
        onEditCommit={() => {}}
      />
    )
    expect(screen.getByText(/no commits/i)).toBeInTheDocument()
  })
})
