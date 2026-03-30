import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'

vi.mock('next/navigation', () => ({
  usePathname: () => '/commits',
  useRouter: () => ({ push: vi.fn() }),
}))

vi.mock('@/lib/api/auth-context', () => ({
  useAuth: () => ({ user: null, isAuthenticated: false, isLoading: false, logout: vi.fn(), setUser: vi.fn() }),
}))

import { AppSidebar } from '@/components/layout/app-sidebar'
import { PageHeader } from '@/components/layout/page-header'

describe('AppSidebar', () => {
  it('renders all PLANNING nav items', () => {
    render(<AppSidebar userRole="member" userName="Test User" />)
    expect(screen.getByText('My Commits')).toBeInTheDocument()
    expect(screen.getByText('Plan Overview')).toBeInTheDocument()
    expect(screen.getByText('Reconciliation')).toBeInTheDocument()
    expect(screen.getByText('Week History')).toBeInTheDocument()
  })

  it('renders PLANNING section label', () => {
    render(<AppSidebar userRole="member" userName="Test User" />)
    expect(screen.getByText('PLANNING')).toBeInTheDocument()
  })

  it('hides MANAGEMENT section for member role', () => {
    render(<AppSidebar userRole="member" userName="Test User" />)
    expect(screen.queryByText('MANAGEMENT')).not.toBeInTheDocument()
    expect(screen.queryByText('Team Dashboard')).not.toBeInTheDocument()
  })

  it('shows MANAGEMENT section for manager role', () => {
    render(<AppSidebar userRole="manager" userName="Manager" />)
    expect(screen.getByText('MANAGEMENT')).toBeInTheDocument()
    expect(screen.getByText('Team Dashboard')).toBeInTheDocument()
  })
})

describe('PageHeader', () => {
  it('renders title', () => {
    render(<PageHeader title="Weekly Commits" />)
    expect(screen.getByText('Weekly Commits')).toBeInTheDocument()
  })

  it('renders subtitle', () => {
    render(<PageHeader title="Test" subtitle="March 16 – 20, 2026" />)
    expect(screen.getByText('March 16 – 20, 2026')).toBeInTheDocument()
  })

  it('renders children (action buttons)', () => {
    render(
      <PageHeader title="Test">
        <button>Add Commit</button>
      </PageHeader>
    )
    expect(screen.getByText('Add Commit')).toBeInTheDocument()
  })

  it('renders badge', () => {
    render(<PageHeader title="Test" badge={<span>DRAFT</span>} />)
    expect(screen.getByText('DRAFT')).toBeInTheDocument()
  })
})
