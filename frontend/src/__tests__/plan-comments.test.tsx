import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'

vi.mock('next/navigation', () => ({
  usePathname: () => '/manager/team/u1',
  useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }),
}))

vi.mock('@/actions/comments', () => ({
  addPlanComment: vi.fn(),
  getPlanComments: vi.fn(),
  deletePlanComment: vi.fn(),
}))

import { PlanComments } from '@/components/manager/plan-comments'

const mockComments = [
  {
    id: 'c1',
    content: 'Great progress on the SSO integration!',
    createdAt: new Date('2026-03-18T10:00:00'),
    author: { id: 'u1', name: 'Jordan Manager' },
  },
  {
    id: 'c2',
    content: 'Consider prioritizing the API work higher.',
    createdAt: new Date('2026-03-18T14:00:00'),
    author: { id: 'u2', name: 'Alex Johnson' },
  },
]

describe('PlanComments', () => {
  it('renders comment thread with author names', () => {
    render(
      <PlanComments
        weeklyPlanId="p1"
        comments={mockComments}
        currentUserId="u1"
        canComment={true}
      />
    )
    expect(screen.getByText('Jordan Manager')).toBeInTheDocument()
    expect(screen.getByText('Alex Johnson')).toBeInTheDocument()
  })

  it('renders comment content', () => {
    render(
      <PlanComments
        weeklyPlanId="p1"
        comments={mockComments}
        currentUserId="u1"
        canComment={true}
      />
    )
    expect(screen.getByText('Great progress on the SSO integration!')).toBeInTheDocument()
    expect(screen.getByText('Consider prioritizing the API work higher.')).toBeInTheDocument()
  })

  it('renders textarea and submit button when canComment is true', () => {
    render(
      <PlanComments
        weeklyPlanId="p1"
        comments={mockComments}
        currentUserId="u1"
        canComment={true}
      />
    )
    expect(screen.getByPlaceholderText('Add a comment...')).toBeInTheDocument()
    expect(screen.getByText('Post Comment')).toBeInTheDocument()
  })

  it('hides textarea when canComment is false', () => {
    render(
      <PlanComments
        weeklyPlanId="p1"
        comments={mockComments}
        currentUserId="u1"
        canComment={false}
      />
    )
    expect(screen.queryByPlaceholderText('Add a comment...')).not.toBeInTheDocument()
  })

  it('renders empty state when no comments', () => {
    render(
      <PlanComments
        weeklyPlanId="p1"
        comments={[]}
        currentUserId="u1"
        canComment={true}
      />
    )
    expect(screen.getByText('No comments yet.')).toBeInTheDocument()
  })

  it('shows delete button only for comments authored by current user', () => {
    render(
      <PlanComments
        weeklyPlanId="p1"
        comments={mockComments}
        currentUserId="u1"
        canComment={true}
      />
    )
    // Only one delete button for Jordan Manager's comment (u1)
    const deleteButtons = screen.getAllByLabelText(/delete comment/i)
    expect(deleteButtons).toHaveLength(1)
  })
})
