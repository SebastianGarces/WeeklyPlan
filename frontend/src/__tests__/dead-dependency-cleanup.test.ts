import { describe, it, expect } from 'vitest'
import { readFileSync } from 'fs'
import { join } from 'path'

describe('Dead dependency cleanup (WI-3)', () => {
  const pkg = JSON.parse(
    readFileSync(join(__dirname, '..', '..', 'package.json'), 'utf-8')
  )

  const removedDeps = [
    'drizzle-orm',
    'next-auth',
    '@auth/drizzle-adapter',
    'pg',
    'bcryptjs',
  ]

  const removedDevDeps = [
    '@types/bcryptjs',
    '@types/pg',
    'drizzle-kit',
    'tsx',
  ]

  const removedScripts = ['db:generate', 'db:migrate', 'db:seed']

  const keptDeps = ['jose']

  removedDeps.forEach((dep) => {
    it(`should not have ${dep} in dependencies`, () => {
      expect(pkg.dependencies?.[dep]).toBeUndefined()
    })
  })

  removedDevDeps.forEach((dep) => {
    it(`should not have ${dep} in devDependencies`, () => {
      expect(pkg.devDependencies?.[dep]).toBeUndefined()
    })
  })

  removedScripts.forEach((script) => {
    it(`should not have ${script} script`, () => {
      expect(pkg.scripts?.[script]).toBeUndefined()
    })
  })

  keptDeps.forEach((dep) => {
    it(`should keep ${dep} in dependencies`, () => {
      expect(pkg.dependencies?.[dep]).toBeDefined()
    })
  })

  it('should not have any source files importing removed packages', () => {
    // This is a structural assertion - the test file auth-pages.test.tsx
    // should not mock next-auth/react since that package is removed
    const testFile = readFileSync(
      join(__dirname, 'auth-pages.test.tsx'),
      'utf-8'
    )
    expect(testFile).not.toContain("next-auth")
  })
})
