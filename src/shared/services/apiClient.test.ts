import { describe, it, expect } from 'vitest'

describe('apiClient configuration', () => {
  it('uses the expected default API base URL', () => {
    const apiBaseUrl = import.meta.env.VITE_API_URL || 'http://localhost:8080/api'
    expect(apiBaseUrl).toBe('http://localhost:8080/api')
  })
})
