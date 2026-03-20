import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'

vi.mock('next/navigation', () => ({
  usePathname: () => '/commits',
  useRouter: () => ({ push: vi.fn() }),
}))

import { RcdoSelector } from '@/components/commits/rcdo-selector'

const mockHierarchy = [
  {
    id: 'rc1',
    name: 'Revenue Growth',
    definingObjectives: [
      {
        id: 'do1',
        name: 'Platform Expansion',
        outcomes: [
          { id: 'o1', name: 'Launch SSO by Q2' },
          { id: 'o2', name: 'Onboard 5 enterprise clients' },
        ],
      },
      {
        id: 'do2',
        name: 'New Market Entry',
        outcomes: [
          { id: 'o3', name: 'Identify 3 target segments' },
        ],
      },
    ],
  },
  {
    id: 'rc2',
    name: 'Customer Delight',
    definingObjectives: [
      {
        id: 'do3',
        name: 'User Experience',
        outcomes: [
          { id: 'o4', name: 'Reduce page load to <2s' },
        ],
      },
    ],
  },
]

describe('RcdoSelector', () => {
  it('renders rally cries list', () => {
    render(<RcdoSelector hierarchy={mockHierarchy} onSelect={() => {}} onClose={() => {}} />)
    expect(screen.getByText('Revenue Growth')).toBeInTheDocument()
    expect(screen.getByText('Customer Delight')).toBeInTheDocument()
  })

  it('selecting a rally cry shows defining objectives', () => {
    render(<RcdoSelector hierarchy={mockHierarchy} onSelect={() => {}} onClose={() => {}} />)
    fireEvent.click(screen.getByText('Revenue Growth'))
    expect(screen.getByText('Platform Expansion')).toBeInTheDocument()
    expect(screen.getByText('New Market Entry')).toBeInTheDocument()
  })

  it('selecting a DO shows outcomes', () => {
    render(<RcdoSelector hierarchy={mockHierarchy} onSelect={() => {}} onClose={() => {}} />)
    fireEvent.click(screen.getByText('Revenue Growth'))
    fireEvent.click(screen.getByText('Platform Expansion'))
    expect(screen.getByText('Launch SSO by Q2')).toBeInTheDocument()
    expect(screen.getByText('Onboard 5 enterprise clients')).toBeInTheDocument()
  })

  it('confirm button disabled until all three selected', () => {
    render(<RcdoSelector hierarchy={mockHierarchy} onSelect={() => {}} onClose={() => {}} />)
    const confirmBtn = screen.getByRole('button', { name: /confirm/i })
    expect(confirmBtn).toBeDisabled()
  })

  it('search filters results across all levels', () => {
    render(<RcdoSelector hierarchy={mockHierarchy} onSelect={() => {}} onClose={() => {}} />)
    const searchInput = screen.getByPlaceholderText(/search/i)
    fireEvent.change(searchInput, { target: { value: 'SSO' } })
    expect(screen.getByText('Revenue Growth')).toBeInTheDocument()
    expect(screen.queryByText('Customer Delight')).not.toBeInTheDocument()
  })
})
