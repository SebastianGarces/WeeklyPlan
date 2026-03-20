import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'

vi.mock('next/navigation', () => ({
  usePathname: () => '/commits',
  useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }),
}))

vi.mock('@/actions/rcdo', () => ({
  getRcdoHierarchy: vi.fn().mockResolvedValue([]),
}))

vi.mock('@/actions/weekly-commits', () => ({
  createCommit: vi.fn(),
  updateCommit: vi.fn(),
  deleteCommit: vi.fn(),
}))

import { CommitForm } from '@/components/commits/commit-form'

describe('CommitForm', () => {
  it('renders all form fields', () => {
    render(<CommitForm planId="p1" commit={null} onClose={() => {}} />)
    expect(screen.getByLabelText(/title/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/description/i)).toBeInTheDocument()
  })

  it('renders submit button for new commit', () => {
    render(<CommitForm planId="p1" commit={null} onClose={() => {}} />)
    expect(screen.getByRole('button', { name: /add commit/i })).toBeInTheDocument()
  })

  it('renders update button in edit mode', () => {
    const existingCommit = {
      id: 'c1',
      title: 'Existing commit',
      description: 'Some description',
      chessCategory: 'strategic' as const,
      priority: 1,
      effortSize: 'L' as const,
      reconciliationStatus: null,
      reconciliationNotes: null,
      carryForward: false,
      carriedForwardFromId: null,
      outcome: null,
    }
    render(<CommitForm planId="p1" commit={existingCommit} onClose={() => {}} />)
    expect(screen.getByRole('button', { name: /update commit/i })).toBeInTheDocument()
  })

  it('shows RCDO link button', () => {
    render(<CommitForm planId="p1" commit={null} onClose={() => {}} />)
    expect(screen.getByRole('button', { name: /link to rcdo/i })).toBeInTheDocument()
  })
})
