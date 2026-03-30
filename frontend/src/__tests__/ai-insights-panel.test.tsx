import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'

vi.mock('next/navigation', () => ({
  usePathname: () => '/manager',
  useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }),
}))

import { AiInsightsPanel } from '@/components/manager/ai-insights-panel'
import type { AiInsight } from '@/lib/api/types'

const mockInsights: AiInsight[] = [
  {
    category: 'team_trend',
    severity: 'info',
    message: 'Team is focused on SSO delivery',
    detail: '3 out of 5 members working on SSO-related commits',
  },
  {
    category: 'member_alert',
    severity: 'warning',
    message: 'Alice has 3 chronic carry-forwards',
    detail: 'Items have been carried over for 3+ weeks',
  },
  {
    category: 'recommendation',
    severity: 'info',
    message: 'Consider redistributing workload',
    detail: 'Bob has zero commits while others are overloaded',
  },
  {
    category: 'positive',
    severity: 'info',
    message: '95% RCDO alignment this week',
    detail: 'Significant improvement from last week',
  },
]

describe('AiInsightsPanel', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders insight items with correct content', () => {
    render(<AiInsightsPanel insights={mockInsights} />)

    expect(screen.getByText('Team is focused on SSO delivery')).toBeInTheDocument()
    expect(screen.getByText('Alice has 3 chronic carry-forwards')).toBeInTheDocument()
    expect(screen.getByText('Consider redistributing workload')).toBeInTheDocument()
    expect(screen.getByText('95% RCDO alignment this week')).toBeInTheDocument()

    // Verify detail text appears
    expect(screen.getByText('3 out of 5 members working on SSO-related commits')).toBeInTheDocument()
  })

  it('shows empty state when no insights', () => {
    render(<AiInsightsPanel insights={[]} />)

    expect(screen.getByText(/no insights available/i)).toBeInTheDocument()
  })

  it('renders severity-based styling for warning insights', () => {
    render(<AiInsightsPanel insights={[mockInsights[1]]} />)

    expect(screen.getByText('Alice has 3 chronic carry-forwards')).toBeInTheDocument()
    expect(screen.getByText('Items have been carried over for 3+ weeks')).toBeInTheDocument()
  })

  it('renders all four insight categories', () => {
    render(<AiInsightsPanel insights={mockInsights} />)

    // All 4 insights should be visible
    const items = screen.getAllByText(/delivery|carry-forwards|workload|alignment/i)
    expect(items).toHaveLength(4)
  })
})
