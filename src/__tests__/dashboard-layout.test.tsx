import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'

vi.mock('next/navigation', () => ({
  usePathname: () => '/commits',
  useRouter: () => ({ push: vi.fn() }),
  redirect: vi.fn(),
}))

import { DashboardShell } from '@/components/layout/dashboard-shell'

describe('DashboardShell', () => {
  it('renders sidebar and children', () => {
    render(
      <DashboardShell userRole="member" userName="Test User">
        <div>Dashboard Content</div>
      </DashboardShell>
    )
    expect(screen.getByText('Dashboard Content')).toBeInTheDocument()
    expect(screen.getByText('My Commits')).toBeInTheDocument()
  })
})
