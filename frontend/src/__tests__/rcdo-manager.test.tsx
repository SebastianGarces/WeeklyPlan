import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'

vi.mock('next/navigation', () => ({
  usePathname: () => '/admin/rcdo',
  useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }),
}))

import { RcdoManager } from '@/components/admin/rcdo-manager'
import type { RcdoActions } from '@/components/admin/rcdo-manager'
import { RcdoFormModal } from '@/components/admin/rcdo-form-modal'

const mockActions: RcdoActions = {
  createRallyCry: vi.fn(),
  updateRallyCry: vi.fn(),
  deleteRallyCry: vi.fn(),
  createDefiningObjective: vi.fn(),
  updateDefiningObjective: vi.fn(),
  deleteDefiningObjective: vi.fn(),
  createOutcome: vi.fn(),
  updateOutcome: vi.fn(),
  deleteOutcome: vi.fn(),
  getRallyCryImpact: vi.fn(),
}

const mockHierarchy = [
  {
    id: 'rc1',
    name: 'Revenue Growth',
    description: 'Drive revenue',
    isActive: true,
    sortOrder: 1,
    definingObjectives: [
      {
        id: 'do1',
        name: 'Platform Expansion',
        description: 'Expand platform',
        sortOrder: 1,
        rallyCryId: 'rc1',
        outcomes: [
          { id: 'o1', name: 'Launch SSO', description: 'Ship SSO', sortOrder: 1, definingObjectiveId: 'do1' },
        ],
      },
    ],
  },
  {
    id: 'rc2',
    name: 'Customer Delight',
    description: 'Happy customers',
    isActive: false,
    sortOrder: 2,
    definingObjectives: [],
  },
]

describe('RcdoManager', () => {
  it('renders rally cry names from hierarchy data', () => {
    render(<RcdoManager hierarchy={mockHierarchy} actions={mockActions} />)
    expect(screen.getByText('Revenue Growth')).toBeInTheDocument()
    expect(screen.getByText('Customer Delight')).toBeInTheDocument()
  })

  it('renders defining objectives within rally cries', () => {
    render(<RcdoManager hierarchy={mockHierarchy} actions={mockActions} />)
    expect(screen.getByText('Platform Expansion')).toBeInTheDocument()
  })

  it('renders outcomes when DO is expanded', () => {
    render(<RcdoManager hierarchy={mockHierarchy} actions={mockActions} />)
    // DOs are collapsed by default, click to expand
    const doButton = screen.getByText('Platform Expansion')
    fireEvent.click(doButton)
    expect(screen.getByText('Launch SSO')).toBeInTheDocument()
  })

  it('shows inactive badge for inactive rally cries', () => {
    render(<RcdoManager hierarchy={mockHierarchy} actions={mockActions} />)
    expect(screen.getByText('Inactive')).toBeInTheDocument()
  })

  it('renders Add Rally Cry button', () => {
    render(<RcdoManager hierarchy={mockHierarchy} actions={mockActions} />)
    expect(screen.getByText('Add Rally Cry')).toBeInTheDocument()
  })

  it('renders Add DO buttons', () => {
    render(<RcdoManager hierarchy={mockHierarchy} actions={mockActions} />)
    expect(screen.getAllByText('Add Objective').length).toBeGreaterThanOrEqual(1)
  })

  it('renders edit buttons for rally cries', () => {
    render(<RcdoManager hierarchy={mockHierarchy} actions={mockActions} />)
    // Each RC should have an edit button
    const editButtons = screen.getAllByLabelText(/edit/i)
    expect(editButtons.length).toBeGreaterThanOrEqual(1)
  })

  it('renders delete buttons for rally cries', () => {
    render(<RcdoManager hierarchy={mockHierarchy} actions={mockActions} />)
    const deleteButtons = screen.getAllByLabelText(/delete/i)
    expect(deleteButtons.length).toBeGreaterThanOrEqual(1)
  })
})

describe('RcdoFormModal', () => {
  it('renders form fields (name and description)', () => {
    render(
      <RcdoFormModal
        isOpen={true}
        onClose={vi.fn()}
        onSubmit={vi.fn()}
        title="Add Rally Cry"
      />
    )
    expect(screen.getByPlaceholderText('Name')).toBeInTheDocument()
    expect(screen.getByPlaceholderText('Description (optional)')).toBeInTheDocument()
  })

  it('renders title', () => {
    render(
      <RcdoFormModal
        isOpen={true}
        onClose={vi.fn()}
        onSubmit={vi.fn()}
        title="Add Rally Cry"
      />
    )
    expect(screen.getByText('Add Rally Cry')).toBeInTheDocument()
  })

  it('pre-fills form in edit mode', () => {
    render(
      <RcdoFormModal
        isOpen={true}
        onClose={vi.fn()}
        onSubmit={vi.fn()}
        title="Edit Rally Cry"
        initialName="Revenue Growth"
        initialDescription="Drive revenue"
      />
    )
    expect(screen.getByDisplayValue('Revenue Growth')).toBeInTheDocument()
    expect(screen.getByDisplayValue('Drive revenue')).toBeInTheDocument()
  })

  it('does not render when closed', () => {
    render(
      <RcdoFormModal
        isOpen={false}
        onClose={vi.fn()}
        onSubmit={vi.fn()}
        title="Add Rally Cry"
      />
    )
    expect(screen.queryByText('Add Rally Cry')).not.toBeInTheDocument()
  })
})
