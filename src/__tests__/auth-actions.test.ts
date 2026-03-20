import { describe, it, expect, vi } from 'vitest'

vi.mock('@/lib/db', () => ({
  db: {
    insert: vi.fn().mockReturnThis(),
    values: vi.fn().mockReturnThis(),
    returning: vi.fn(),
  },
}))

vi.mock('bcryptjs', () => ({
  hash: vi.fn().mockResolvedValue('hashed_password'),
}))

import { register } from '@/actions/auth'

describe('register action', () => {
  it('returns error on missing fields', async () => {
    const formData = new FormData()
    const result = await register(null, formData)
    expect(result?.error).toBeTruthy()
  })

  it('returns error when name is missing', async () => {
    const formData = new FormData()
    formData.set('email', 'test@example.com')
    formData.set('password', 'password123')
    const result = await register(null, formData)
    expect(result?.error).toBeTruthy()
  })
})
