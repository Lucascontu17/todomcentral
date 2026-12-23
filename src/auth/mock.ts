export interface MockIdentity {
  clerkId: string
  email: string
  firstName: string
  lastName: string
  phone?: string | null
}

function toBase64Url(json: string): string {
  const bytes = new TextEncoder().encode(json)
  let binary = ''
  for (const b of bytes) binary += String.fromCharCode(b)
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

export function createMockToken(identity: MockIdentity): string {
  return `mock.${toBase64Url(JSON.stringify(identity))}`
}

export function generateMockClerkId(): string {
  return `user_mock_${crypto.randomUUID()}`
}
