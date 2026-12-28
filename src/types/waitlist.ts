export interface UniversityStat {
  shortName: string
  count: number
}

export interface WaitlistStats {
  totalCapacity: number
  remainingSpots: number
  verifiedCount: number
  universities: UniversityStat[]
}

export interface RegisterRequest {
  name: string
  email: string
  isAdult: boolean
  referralCode?: string
}

export interface RegisterResponse {
  status: 'OTP_SENT' | 'ALREADY_VERIFIED'
  maskedEmail: string
  university: string
  position: number | null
  referralCode: string | null
  remainingSpots: number | null
}

export interface VerifyResponse {
  position: number
  university: string
  referralCode: string
  referralCount: number
  remainingSpots: number
  totalCapacity: number
}

export interface ConfirmedEntry {
  position: number
  university: string
  referralCode: string | null
  remainingSpots: number | null
  totalCapacity: number | null
}

export class WaitlistApiError extends Error {
  constructor(
    message: string,
    readonly code: string,
    readonly timestamp: string,
    readonly status: number,
  ) {
    super(message)
    this.name = 'WaitlistApiError'
  }
}
