import type {
  RegisterRequest,
  RegisterResponse,
  VerifyResponse,
  WaitlistStats,
} from '@/types/waitlist'
import { WaitlistApiError } from '@/types/waitlist'
import { normalizeWaitlistApiUrl } from '@/api/normalizeWaitlistApiUrl'

const API_URL = import.meta.env.DEV
  ? '/_backend'
  : normalizeWaitlistApiUrl(import.meta.env.VITE_API_URL)

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function isNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value)
}

function parseStats(value: unknown): WaitlistStats {
  if (
    !isRecord(value) ||
    !isNumber(value.totalCapacity) ||
    !isNumber(value.remainingSpots) ||
    !isNumber(value.verifiedCount) ||
    !Array.isArray(value.universities)
  ) {
    throw new Error('El backend devolvió estadísticas con un formato no válido.')
  }

  const universities = value.universities.map((item) => {
    const count =
      isRecord(item) && isNumber(item.count)
        ? item.count
        : isRecord(item) && isNumber(item.verifiedCount)
          ? item.verifiedCount
          : null

    if (!isRecord(item) || typeof item.shortName !== 'string' || count === null) {
      throw new Error('El backend devolvió un ranking con un formato no válido.')
    }
    return { shortName: item.shortName, count }
  })

  return {
    totalCapacity: value.totalCapacity,
    remainingSpots: value.remainingSpots,
    verifiedCount: value.verifiedCount,
    universities,
  }
}

function parseRegisterResponse(value: unknown): RegisterResponse {
  if (
    !isRecord(value) ||
    (value.status !== 'OTP_SENT' && value.status !== 'ALREADY_VERIFIED') ||
    typeof value.maskedEmail !== 'string' ||
    typeof value.university !== 'string' ||
    (value.position !== null && !isNumber(value.position)) ||
    (value.referralCode !== null && typeof value.referralCode !== 'string') ||
    (value.remainingSpots !== null && !isNumber(value.remainingSpots))
  ) {
    throw new Error('El backend devolvió una respuesta de registro con un formato no válido.')
  }

  return {
    status: value.status,
    maskedEmail: value.maskedEmail,
    university: value.university,
    position: value.position,
    referralCode: value.referralCode,
    remainingSpots: value.remainingSpots,
  }
}

function parseVerifyResponse(value: unknown): VerifyResponse {
  if (
    !isRecord(value) ||
    !isNumber(value.position) ||
    typeof value.university !== 'string' ||
    typeof value.referralCode !== 'string' ||
    !isNumber(value.referralCount) ||
    !isNumber(value.remainingSpots) ||
    !isNumber(value.totalCapacity)
  ) {
    throw new Error('El backend devolvió una respuesta de verificación con un formato no válido.')
  }

  return {
    position: value.position,
    university: value.university,
    referralCode: value.referralCode,
    referralCount: value.referralCount,
    remainingSpots: value.remainingSpots,
    totalCapacity: value.totalCapacity,
  }
}

async function requestJson(
  path: string,
  init?: RequestInit,
): Promise<unknown> {
  const response = await fetch(`${API_URL.replace(/\/+$/, '')}${path}`, {
    ...init,
    headers: {
      ...(init?.body ? { 'Content-Type': 'application/json' } : {}),
      ...init?.headers,
    },
  })
  const payload: unknown = await response.json()

  if (!response.ok) {
    if (
      isRecord(payload) &&
      typeof payload.code === 'string' &&
      typeof payload.message === 'string' &&
      typeof payload.timestamp === 'string'
    ) {
      throw new WaitlistApiError(
        payload.message,
        payload.code,
        payload.timestamp,
        response.status,
      )
    }

    throw new WaitlistApiError(
      'No pudimos completar la solicitud. Inténtalo de nuevo.',
      'REQUEST_FAILED',
      '',
      response.status,
    )
  }

  return payload
}

export async function getWaitlistStats(): Promise<WaitlistStats> {
  return parseStats(await requestJson('/stats'))
}

export async function registerWaitlist(
  request: RegisterRequest,
): Promise<RegisterResponse> {
  const payload = await requestJson('/register', {
    method: 'POST',
    body: JSON.stringify(request),
  })
  return parseRegisterResponse(payload)
}

export async function verifyWaitlist(
  email: string,
  code: string,
): Promise<VerifyResponse> {
  const payload = await requestJson('/verify', {
    method: 'POST',
    body: JSON.stringify({ email, code }),
  })
  return parseVerifyResponse(payload)
}
