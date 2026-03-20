import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'

vi.mock('next/navigation', () => ({
  usePathname: () => '/history',
  useRouter: () => ({ push: vi.fn() }),
}))

import { WeekCard } from '@/components/history/week-card'

const mockWeek = {
  id: 'p1',
  weekStartDate: '2026-03-16',
  status: 'draft',
  commitCount: 3,
  completionPercentage: 0,
  alignmentPercentage: 100,
  summary: '3 commits · In Progress',
}

const mockReconciledWeek = {
  id: 'p2',
  weekStartDate: '2026-03-09',
  status: 'reconciled',
  commitCount: 4,
  completionPercentage: 75,
  alignmentPercentage: 100,
  summary: '4 commits · 3 done, 1 partial',
}

describe('WeekCard', () => {
  it('renders date range', () => {
    render(<WeekCard week={mockWeek} isCurrentWeek={true} />)
    expect(screen.getByText(/March 16/)).toBeInTheDocument()
  })

  it('renders status badge', () => {
    render(<WeekCard week={mockReconciledWeek} isCurrentWeek={false} />)
    expect(screen.getByText(/RECONCILED/i)).toBeInTheDocument()
  })

  it('renders completion percentage', () => {
    render(<WeekCard week={mockReconciledWeek} isCurrentWeek={false} />)
    expect(screen.getByText('75%')).toBeInTheDocument()
  })

  it('renders summary text', () => {
    render(<WeekCard week={mockReconciledWeek} isCurrentWeek={false} />)
    expect(screen.getByText(/4 commits/)).toBeInTheDocument()
  })
})
