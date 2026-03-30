import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Modal } from '@/components/ui/modal'
import { Input } from '@/components/ui/input'
import { ProgressBar } from '@/components/ui/progress-bar'

describe('Button', () => {
  it('renders with children', () => {
    render(<Button>Click me</Button>)
    expect(screen.getByRole('button', { name: 'Click me' })).toBeInTheDocument()
  })

  it('handles onClick', () => {
    const onClick = vi.fn()
    render(<Button onClick={onClick}>Click</Button>)
    fireEvent.click(screen.getByRole('button'))
    expect(onClick).toHaveBeenCalledOnce()
  })

  it('renders disabled state', () => {
    render(<Button disabled>Disabled</Button>)
    expect(screen.getByRole('button')).toBeDisabled()
  })

  it('applies variant classes', () => {
    const { container } = render(<Button variant="danger">Delete</Button>)
    expect(container.firstChild).toHaveClass('bg-status-carry')
  })
})

describe('Badge', () => {
  it('renders status badge with text', () => {
    render(<Badge variant="draft">DRAFT</Badge>)
    expect(screen.getByText('DRAFT')).toBeInTheDocument()
  })

  it('renders reconciled badge', () => {
    render(<Badge variant="reconciled">RECONCILED</Badge>)
    expect(screen.getByText('RECONCILED')).toBeInTheDocument()
  })

  it('renders priority badge', () => {
    render(<Badge variant="priority">P1</Badge>)
    expect(screen.getByText('P1')).toBeInTheDocument()
  })

  it('renders chess category badge', () => {
    render(<Badge variant="strategic">Strategic</Badge>)
    expect(screen.getByText('Strategic')).toBeInTheDocument()
  })

  it('renders effort badge', () => {
    render(<Badge variant="effort">M</Badge>)
    expect(screen.getByText('M')).toBeInTheDocument()
  })
})

describe('Modal', () => {
  it('renders children when open', () => {
    render(
      <Modal isOpen={true} onClose={() => {}}>
        <div>Modal Content</div>
      </Modal>
    )
    expect(screen.getByText('Modal Content')).toBeInTheDocument()
  })

  it('does not render when closed', () => {
    render(
      <Modal isOpen={false} onClose={() => {}}>
        <div>Modal Content</div>
      </Modal>
    )
    expect(screen.queryByText('Modal Content')).not.toBeInTheDocument()
  })

  it('calls onClose on backdrop click', () => {
    const onClose = vi.fn()
    render(
      <Modal isOpen={true} onClose={onClose}>
        <div>Content</div>
      </Modal>
    )
    const backdrop = screen.getByTestId('modal-backdrop')
    fireEvent.click(backdrop)
    expect(onClose).toHaveBeenCalledOnce()
  })

  it('calls onClose on ESC key', () => {
    const onClose = vi.fn()
    render(
      <Modal isOpen={true} onClose={onClose}>
        <div>Content</div>
      </Modal>
    )
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(onClose).toHaveBeenCalledOnce()
  })
})

describe('Input', () => {
  it('renders with placeholder', () => {
    render(<Input placeholder="Enter text" />)
    expect(screen.getByPlaceholderText('Enter text')).toBeInTheDocument()
  })

  it('applies custom className', () => {
    const { container } = render(<Input className="custom-class" />)
    expect(container.querySelector('input')).toHaveClass('custom-class')
  })
})

describe('ProgressBar', () => {
  it('renders with correct fill width', () => {
    const { container } = render(<ProgressBar value={75} />)
    const fill = container.querySelector('[data-testid="progress-fill"]')
    expect(fill).toHaveStyle({ width: '75%' })
  })

  it('clamps to 0-100 range', () => {
    const { container } = render(<ProgressBar value={150} />)
    const fill = container.querySelector('[data-testid="progress-fill"]')
    expect(fill).toHaveStyle({ width: '100%' })
  })
})
