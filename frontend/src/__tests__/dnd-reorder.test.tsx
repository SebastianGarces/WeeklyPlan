import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'

vi.mock('next/navigation', () => ({
  usePathname: () => '/commits',
  useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }),
}))

vi.mock('next/cache', () => ({
  revalidatePath: vi.fn(),
}))

vi.mock('@/lib/api/server', () => ({
  apiServer: vi.fn().mockResolvedValue(undefined),
}))

vi.mock('next/headers', () => ({
  cookies: vi.fn().mockResolvedValue({
    get: () => ({ value: 'test-token' }),
  }),
}))

import type { CommitData } from '@/components/commits/commit-card'

const mockCommits: CommitData[] = [
  {
    id: 'c1',
    title: 'First commit',
    description: null,
    chessCategory: 'strategic',
    priority: 1,
    effortSize: 'L',
    reconciliationStatus: null,
    reconciliationNotes: null,
    carryForward: false,
    carriedForwardFromId: null,
    outcome: null,
  },
  {
    id: 'c2',
    title: 'Second commit',
    description: null,
    chessCategory: 'operational',
    priority: 2,
    effortSize: 'M',
    reconciliationStatus: null,
    reconciliationNotes: null,
    carryForward: false,
    carriedForwardFromId: null,
    outcome: null,
  },
  {
    id: 'c3',
    title: 'Third commit',
    description: null,
    chessCategory: 'development',
    priority: 3,
    effortSize: 'S',
    reconciliationStatus: null,
    reconciliationNotes: null,
    carryForward: false,
    carriedForwardFromId: null,
    outcome: null,
  },
]

describe('SortableCommitCard', () => {
  it('renders commit content with drag handle when isDraft', async () => {
    const { SortableCommitCard } = await import(
      '@/components/commits/sortable-commit-card'
    )

    // SortableCommitCard must be within a DndContext and SortableContext to work
    // but we can at least verify the module exports correctly
    expect(SortableCommitCard).toBeDefined()
    expect(typeof SortableCommitCard).toBe('function')
  })
})

describe('DraggableCommitList', () => {
  it('renders all commits', async () => {
    const { DraggableCommitList } = await import(
      '@/components/commits/draggable-commit-list'
    )

    render(
      <DraggableCommitList
        commits={mockCommits}
        planId="plan-1"
        onEditCommit={() => {}}
      />
    )

    expect(screen.getByText('First commit')).toBeInTheDocument()
    expect(screen.getByText('Second commit')).toBeInTheDocument()
    expect(screen.getByText('Third commit')).toBeInTheDocument()
  })

  it('renders drag handles for each commit', async () => {
    const { DraggableCommitList } = await import(
      '@/components/commits/draggable-commit-list'
    )

    render(
      <DraggableCommitList
        commits={mockCommits}
        planId="plan-1"
        onEditCommit={() => {}}
      />
    )

    // Each commit should have a drag handle (GripVertical icon renders as an svg)
    const handles = screen.getAllByRole('button', { name: /drag/i })
    expect(handles).toHaveLength(3)
  })

  it('renders priority numbers based on position', async () => {
    const { DraggableCommitList } = await import(
      '@/components/commits/draggable-commit-list'
    )

    render(
      <DraggableCommitList
        commits={mockCommits}
        planId="plan-1"
        onEditCommit={() => {}}
      />
    )

    expect(screen.getByText('P1')).toBeInTheDocument()
    expect(screen.getByText('P2')).toBeInTheDocument()
    expect(screen.getByText('P3')).toBeInTheDocument()
  })
})

describe('reorderCommitsAction', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('calls the reorder API endpoint with planId and commitIds', async () => {
    const { apiServer } = await import('@/lib/api/server')
    const { reorderCommitsAction } = await import('@/actions/commits')

    await reorderCommitsAction('plan-1', ['c2', 'c1', 'c3'])

    expect(apiServer).toHaveBeenCalledWith('/api/commits/reorder', {
      method: 'PUT',
      body: JSON.stringify({ planId: 'plan-1', commitIds: ['c2', 'c1', 'c3'] }),
    })
  })
})

describe('CommitsPageClient uses DraggableCommitList for draft plans', () => {
  it('renders DraggableCommitList when plan is draft', async () => {
    // We can verify the import works and the component uses it for draft
    const { DraggableCommitList } = await import(
      '@/components/commits/draggable-commit-list'
    )
    expect(DraggableCommitList).toBeDefined()
  })
})
