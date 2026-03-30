import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'

// Mock next/navigation
vi.mock('next/navigation', () => ({
  usePathname: () => '/commits',
  useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }),
}))

// Mock server actions
const mockSuggestCommits = vi.fn()
const mockCreateCommit = vi.fn()

vi.mock('@/actions/ai', () => ({
  suggestCommitsAction: (...args: unknown[]) => mockSuggestCommits(...args),
}))

vi.mock('@/actions/commits', () => ({
  createCommitAction: (...args: unknown[]) => mockCreateCommit(...args),
}))

import { AiSuggestionsPanel } from '@/components/commits/ai-suggestions-panel'

const mockSuggestions = [
  {
    title: 'Implement OAuth2 callback handler',
    description: 'Build the callback endpoint for SSO flow',
    outcomeId: 'outcome-1',
    outcomeName: 'Launch SSO by Q2',
    chessCategory: 'strategic',
    effortSize: 'M',
    rationale: 'Critical path item for SSO delivery',
  },
  {
    title: 'Write SSO integration tests',
    description: 'Cover happy path and error cases',
    outcomeId: 'outcome-2',
    outcomeName: 'Launch SSO by Q2',
    chessCategory: 'development',
    effortSize: 'S',
    rationale: 'Ensures quality of SSO implementation',
  },
]

describe('AiSuggestionsPanel', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders suggestions when autoFetch loads data', async () => {
    mockSuggestCommits.mockResolvedValue({
      suggestions: mockSuggestions,
      summary: 'Focus on SSO implementation this week',
    })

    render(<AiSuggestionsPanel planId="plan-1" onCommitAdded={vi.fn()} autoFetch />)

    await waitFor(() => {
      expect(screen.getByText('Implement OAuth2 callback handler')).toBeInTheDocument()
    })

    expect(screen.getByText('Write SSO integration tests')).toBeInTheDocument()
    expect(screen.getByText('Focus on SSO implementation this week')).toBeInTheDocument()
  })

  it('shows loading state', async () => {
    let resolvePromise: (value: unknown) => void
    const promise = new Promise((resolve) => {
      resolvePromise = resolve
    })
    mockSuggestCommits.mockReturnValue(promise)

    render(<AiSuggestionsPanel planId="plan-1" onCommitAdded={vi.fn()} autoFetch />)

    await waitFor(() => {
      expect(screen.getByText(/generating suggestions/i)).toBeInTheDocument()
    })

    // Resolve to clean up
    resolvePromise!({ suggestions: [], summary: '' })
  })

  it('"Add to Plan" button calls createCommitAction', async () => {
    mockSuggestCommits.mockResolvedValue({
      suggestions: [mockSuggestions[0]],
      summary: 'Test summary',
    })
    mockCreateCommit.mockResolvedValue(undefined)

    const onCommitAdded = vi.fn()
    render(<AiSuggestionsPanel planId="plan-1" onCommitAdded={onCommitAdded} autoFetch />)

    await waitFor(() => {
      expect(screen.getByText('Implement OAuth2 callback handler')).toBeInTheDocument()
    })

    fireEvent.click(screen.getByText(/add to plan/i))

    await waitFor(() => {
      expect(mockCreateCommit).toHaveBeenCalledWith({
        weeklyPlanId: 'plan-1',
        title: 'Implement OAuth2 callback handler',
        description: 'Build the callback endpoint for SSO flow',
        outcomeId: 'outcome-1',
        chessCategory: 'strategic',
        effortSize: 'M',
      })
    })
  })

  it('renders error state message', async () => {
    mockSuggestCommits.mockRejectedValue(new Error('Network error'))

    render(<AiSuggestionsPanel planId="plan-1" onCommitAdded={vi.fn()} autoFetch />)

    await waitFor(() => {
      expect(screen.getByText(/suggestions unavailable/i)).toBeInTheDocument()
    })
  })
})
