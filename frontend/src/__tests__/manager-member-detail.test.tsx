import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'

vi.mock('next/navigation', () => ({
  usePathname: () => '/manager/team/u1',
  useRouter: () => ({ push: vi.fn() }),
}))

import { MemberHistory } from '@/components/manager/member-history'

const mockHistory = [
  {
    id: 'p1',
    weekStartDate: '2026-03-09',
    status: 'reconciled',
    commitCount: 3,
    completionPercentage: 67,
    alignmentPercentage: 100,
    carryForwardCount: 0,
    summary: '3 commits · 2 done, 1 partial',
  },
  {
    id: 'p2',
    weekStartDate: '2026-03-02',
    status: 'reconciled',
    commitCount: 4,
    completionPercentage: 75,
    alignmentPercentage: 75,
    carryForwardCount: 1,
    summary: '4 commits · 3 done, 1 carry forward',
  },
]

describe('MemberHistory', () => {
  it('renders history cards with completion bars', () => {
    render(<MemberHistory history={mockHistory} />)
    expect(screen.getByText('67%')).toBeInTheDocument()
    expect(screen.getByText('75%')).toBeInTheDocument()
  })

  it('renders date ranges', () => {
    render(<MemberHistory history={mockHistory} />)
    expect(screen.getByText(/March 9/)).toBeInTheDocument()
    expect(screen.getByText(/March 2/)).toBeInTheDocument()
  })

  it('renders reconciled status', () => {
    render(<MemberHistory history={mockHistory} />)
    const badges = screen.getAllByText(/RECONCILED/i)
    expect(badges.length).toBe(2)
  })
})
