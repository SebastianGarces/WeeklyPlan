import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'

vi.mock('next/navigation', () => ({
  usePathname: () => '/manager',
  useRouter: () => ({ push: vi.fn() }),
}))

import { RcdoDistributionBar } from '@/components/manager/rcdo-distribution-bar'
import { RcdoDistribution } from '@/components/manager/rcdo-distribution'

const mockDistribution = {
  rallyCries: [
    {
      id: 'rc1',
      name: 'Revenue Growth',
      commitCount: 5,
      percentage: 50,
      members: [
        { userId: 'u1', name: 'Alex Johnson', count: 3 },
        { userId: 'u2', name: 'Sarah Miller', count: 2 },
      ],
    },
    {
      id: 'rc2',
      name: 'Operational Excellence',
      commitCount: 3,
      percentage: 30,
      members: [
        { userId: 'u1', name: 'Alex Johnson', count: 1 },
        { userId: 'u3', name: 'Mike Chen', count: 2 },
      ],
    },
    {
      id: 'rc3',
      name: 'Customer Delight',
      commitCount: 0,
      percentage: 0,
      members: [],
    },
  ],
  unalignedCount: 2,
}

describe('RcdoDistributionBar', () => {
  it('renders segments for each rally cry with commits', () => {
    const { container } = render(
      <RcdoDistributionBar rallyCries={mockDistribution.rallyCries} unalignedCount={mockDistribution.unalignedCount} />
    )
    // Should have segments for RC1 (50%), RC2 (30%), and unaligned (20%)
    const segments = container.querySelectorAll('[data-testid^="rcdo-bar-segment"]')
    expect(segments.length).toBeGreaterThanOrEqual(2) // At least the two RCs with commits
  })

  it('renders unaligned segment when unalignedCount > 0', () => {
    render(
      <RcdoDistributionBar rallyCries={mockDistribution.rallyCries} unalignedCount={2} />
    )
    expect(screen.getByTestId('rcdo-bar-unaligned')).toBeInTheDocument()
  })

  it('does not render unaligned segment when unalignedCount is 0', () => {
    render(
      <RcdoDistributionBar rallyCries={mockDistribution.rallyCries} unalignedCount={0} />
    )
    expect(screen.queryByTestId('rcdo-bar-unaligned')).not.toBeInTheDocument()
  })

  it('shows tooltip text on hover with RC name and count', () => {
    render(
      <RcdoDistributionBar rallyCries={mockDistribution.rallyCries} unalignedCount={mockDistribution.unalignedCount} />
    )
    const segment = screen.getByTestId('rcdo-bar-segment-rc1')
    expect(segment).toHaveAttribute('title', 'Revenue Growth: 5 commits')
  })
})

describe('RcdoDistribution', () => {
  it('renders a card for each rally cry', () => {
    render(<RcdoDistribution distribution={mockDistribution} />)
    expect(screen.getByText('Revenue Growth')).toBeInTheDocument()
    expect(screen.getByText('Operational Excellence')).toBeInTheDocument()
    expect(screen.getByText('Customer Delight')).toBeInTheDocument()
  })

  it('renders commit counts for each rally cry', () => {
    render(<RcdoDistribution distribution={mockDistribution} />)
    expect(screen.getByText('5 commits')).toBeInTheDocument()
    expect(screen.getByText('3 commits')).toBeInTheDocument()
  })

  it('highlights rally cries with 0 commits in warning style', () => {
    const { container } = render(<RcdoDistribution distribution={mockDistribution} />)
    const warningCard = container.querySelector('[data-testid="rcdo-card-rc3"]')
    expect(warningCard).toBeInTheDocument()
    // Should have warning text color class
    expect(warningCard?.querySelector('.text-status-carry')).toBeInTheDocument()
  })

  it('renders per-member breakdown within each RC', () => {
    render(<RcdoDistribution distribution={mockDistribution} />)
    // Alex Johnson should appear in Revenue Growth section
    expect(screen.getAllByText('Alex Johnson').length).toBeGreaterThanOrEqual(1)
    expect(screen.getAllByText('Sarah Miller').length).toBeGreaterThanOrEqual(1)
  })

  it('renders percentage for each rally cry', () => {
    render(<RcdoDistribution distribution={mockDistribution} />)
    expect(screen.getByText('50%')).toBeInTheDocument()
    expect(screen.getByText('30%')).toBeInTheDocument()
  })

  it('shows unaligned count when > 0', () => {
    render(<RcdoDistribution distribution={mockDistribution} />)
    expect(screen.getByText(/2 unaligned/i)).toBeInTheDocument()
  })

  it('renders the stacked distribution bar', () => {
    const { container } = render(<RcdoDistribution distribution={mockDistribution} />)
    expect(container.querySelector('[data-testid="rcdo-distribution-bar"]')).toBeInTheDocument()
  })
})
