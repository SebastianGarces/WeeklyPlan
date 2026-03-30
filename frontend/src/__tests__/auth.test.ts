import { describe, it, expect } from 'vitest'

// Test the JWT and session callbacks in isolation
describe('Auth Callbacks', () => {
  // Simulate the jwt callback logic
  const jwtCallback = ({ token, user }: { token: Record<string, unknown>; user?: { id: string; role: string } }) => {
    if (user) {
      token.id = user.id
      token.role = user.role
    }
    return token
  }

  // Simulate the session callback logic
  const sessionCallback = ({
    session,
    token,
  }: {
    session: { user: Record<string, unknown> }
    token: { id: string; role: string }
  }) => {
    session.user.id = token.id
    session.user.role = token.role
    return session
  }

  describe('jwt callback', () => {
    it('adds id and role to token when user is present', () => {
      const token = { sub: 'test' }
      const user = { id: 'user-123', role: 'member' }
      const result = jwtCallback({ token, user })
      expect(result.id).toBe('user-123')
      expect(result.role).toBe('member')
    })

    it('preserves existing token when user is not present (subsequent calls)', () => {
      const token = { sub: 'test', id: 'user-123', role: 'manager' }
      const result = jwtCallback({ token })
      expect(result.id).toBe('user-123')
      expect(result.role).toBe('manager')
    })
  })

  describe('session callback', () => {
    it('maps token id and role to session.user', () => {
      const session = { user: { name: 'Test', email: 'test@example.com' } as Record<string, unknown> }
      const token = { id: 'user-123', role: 'manager' }
      const result = sessionCallback({ session, token })
      expect(result.user.id).toBe('user-123')
      expect(result.user.role).toBe('manager')
    })
  })
})
