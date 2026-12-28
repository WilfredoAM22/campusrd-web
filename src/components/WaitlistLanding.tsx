import {
  ArrowDown,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronRight,
  Coffee,
  Copy,
  LoaderCircle,
  LockKeyhole,
  MessageCircle,
  ShieldCheck,
  UsersRound,
} from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import CampusLogo from '@/components/CampusLogo'
import OtpInput from '@/components/OtpInput'
import UniversityRanking from '@/components/UniversityRanking'
import WaitlistSignupForm, {
  type FormOrigin,
} from '@/components/WaitlistSignupForm'
import {
  getWaitlistStats,
  registerWaitlist,
  verifyWaitlist,
} from '@/api/waitlistApi'
import { WaitlistApiError } from '@/types/waitlist'
import type {
  ConfirmedEntry,
  WaitlistStats,
} from '@/types/waitlist'

type FlowState =
  | {
      type: 'form'
      error: string | null
      origin: FormOrigin | null
      name?: string
      email?: string
    }
  | { type: 'loading'; name: string; email: string }
  | {
      type: 'otp'
      name: string
      email: string
      maskedEmail: string
      university: string
      invitedBy: string | null
      error: string | null
    }
  | { type: 'confirmed'; entry: ConfirmedEntry }

const plans = [
  {
    number: '01',
    title: 'Café entre clases',
    description: 'Una pausa breve y una conversación que no estaba en el horario.',
    icon: Coffee,
    tone: 'bg-sun text-ink',
  },
  {
    number: '02',
    title: 'Estudiar en compañía',
    description: 'Compartir apuntes, resolver dudas y llegar mejor al parcial.',
    icon: BookOpen,
    tone: 'bg-sky text-ink',
  },
  {
    number: '03',
    title: 'Un plan después de salir',
    description: 'Conocer gente nueva sin tener que llegar con un grupo armado.',
    icon: UsersRound,
    tone: 'bg-blush text-ink',
  },
]

const interestTags = [
  { label: 'Amistades', tone: 'bg-sage' },
  { label: 'Grupo de estudio', tone: 'bg-sun' },
  { label: 'Planes', tone: 'bg-sky' },
  { label: 'Conocer a alguien', tone: 'bg-blush' },
]

const valueTones = [
  'border-coral text-coral',
  'border-action text-action',
  'border-[#C5A347] text-[#8B6D22]',
]

const steps = [
  {
    number: '01',
    title: 'Verifica tu correo',
    description: 'Confirma que estudias en una universidad dominicana con tu correo .edu.do.',
  },
  {
    number: '02',
    title: 'Cuéntanos qué buscas',
    description: 'Amistades, estudiar en grupo o encontrar planes cerca de tu campus.',
  },
  {
    number: '03',
    title: 'Súmate a un plan',
    description: 'Cuando abramos la comunidad, podrás empezar por algo sencillo y en grupo.',
  },
]

const valueProps = [
  {
    title: 'La universidad en común',
    description: 'Una forma más cercana de conocer gente que vive una etapa parecida a la tuya.',
  },
  {
    title: 'Identidad verificada',
    description: 'El acceso empieza confirmando un correo universitario .edu.do.',
  },
  {
    title: 'Conexiones auténticas',
    description: 'Amistades, estudio y planes compartidos. No solo citas.',
  },
]

function formatCount(value: number) {
  return value.toLocaleString('es-DO')
}

function getApiErrorMessage(error: unknown, fallback: string) {
  if (error instanceof WaitlistApiError) {
    switch (error.code) {
      case 'INVALID_UNIVERSITY_EMAIL':
        return 'Usa un correo universitario terminado en .edu.do.'
      case 'UNDERAGE_USER':
        return 'Debes tener 18 años o más para unirte a la lista.'
      case 'WAITLIST_FULL':
        return 'La lista alcanzó su capacidad por ahora. Gracias por tu interés.'
      case 'TOO_MANY_OTP_REQUESTS':
        return 'Has solicitado varios códigos. Espera un momento antes de intentarlo de nuevo.'
      default:
        return error.message || fallback
    }
  }

  return fallback
}

function maskEmail(email: string) {
  const [localPart, domain] = email.split('@')
  if (!localPart || !domain) return email
  const visible = localPart.length > 2 ? `${localPart[0]}•••${localPart.at(-1)}` : `${localPart[0]}•••`
  return `${visible}@${domain}`
}

function Header() {
  return (
    <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-3 sm:px-8 sm:py-4 lg:px-12">
      <a href="#" aria-label="CampusRD, inicio" className="flex items-center gap-2.5">
        <CampusLogo />
      </a>
      <nav aria-label="Navegación principal" className="hidden items-center gap-7 sm:flex">
        <a href="#como-funciona" className="text-sm font-medium text-muted transition hover:text-ink">
          Cómo funciona
        </a>
        <a href="#universidades" className="text-sm font-medium text-muted transition hover:text-ink">
          Universidades
        </a>
        <a
          href="#unirme"
          className="inline-flex h-12 items-center gap-2 rounded-lg bg-action px-4 text-sm font-semibold text-white transition hover:bg-coral"
        >
          Reservar mi lugar <ArrowRight aria-hidden="true" className="size-4" />
        </a>
      </nav>
      <span className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-3 py-1.5 text-xs font-semibold text-action sm:hidden">
        <span className="size-2 rounded-full bg-coral" />
        Solo .edu.do
      </span>
    </header>
  )
}

function SpotsIndicator({
  stats,
  loading,
}: {
  stats: WaitlistStats | null
  loading: boolean
}) {
  const percentage =
    stats && stats.totalCapacity > 0
      ? Math.min(100, Math.max(0, (stats.verifiedCount / stats.totalCapacity) * 100))
      : 0

  return (
    <div className="mt-3 rounded-xl bg-soft px-4 py-3">
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs font-semibold text-action">Grupo fundador</p>
        <p className="text-right text-xs font-semibold tabular-nums text-ink">
          {stats
            ? `${formatCount(stats.remainingSpots)} de ${formatCount(stats.totalCapacity)} lugares`
            : loading
              ? 'Consultando lugares'
              : 'Disponibilidad no disponible'}
        </p>
      </div>
      <div
        className="mt-2 h-1.5 overflow-hidden rounded-full bg-white"
        role={stats ? 'progressbar' : undefined}
        aria-label={stats ? 'Lugares de la lista ocupados' : undefined}
        aria-valuemin={stats ? 0 : undefined}
        aria-valuemax={stats?.totalCapacity}
        aria-valuenow={stats?.verifiedCount}
      >
        <div
          className="h-full rounded-full bg-coral transition-[width] duration-500"
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  )
}

function ConfirmationPass({
  entry,
}: {
  entry: ConfirmedEntry
}) {
  const [copied, setCopied] = useState(false)
  const [copyError, setCopyError] = useState(false)
  const inviteUrl =
    typeof window === 'undefined' || !entry.referralCode
      ? ''
      : `${window.location.origin}/?ref=${encodeURIComponent(entry.referralCode)}`
  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(
    `Ya reservé mi lugar en CampusRD, una comunidad para estudiantes universitarios dominicanos. Súmate aquí: ${inviteUrl}`,
  )}`

  async function copyInviteLink() {
    setCopied(false)
    setCopyError(false)
    try {
      await navigator.clipboard.writeText(inviteUrl)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2500)
    } catch {
      setCopyError(true)
    }
  }

  return (
    <div
      className="overflow-hidden rounded-2xl border border-line bg-white"
      aria-label="Pase de confirmación de CampusRD"
    >
      <div className="flex items-center justify-between gap-4 px-5 py-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-action">
            Grupo fundador
          </p>
          <h2 className="mt-1 font-display text-xl font-bold text-ink">
            Ya tienes tu lugar.
          </h2>
        </div>
        <CheckCircle2 aria-hidden="true" className="size-6 shrink-0 text-action" />
      </div>

      <div className="mx-5 border-t border-dashed border-line" />

      <div className="px-5 py-5">
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">
          Puesto en la lista
        </p>
        <p className="mt-1 font-display text-5xl font-bold tracking-tight text-ink">
          #{formatCount(entry.position)}
        </p>
        {entry.remainingSpots !== null && (
          <p className="mt-1 text-xs text-muted">
            {formatCount(entry.remainingSpots)} cupos disponibles
          </p>
        )}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-soft px-3 py-1.5 text-xs font-semibold text-action">
            <ShieldCheck aria-hidden="true" className="size-3.5" />
            Correo verificado
          </span>
          <span className="rounded-full border border-line px-3 py-1.5 text-xs font-semibold text-ink">
            {entry.university}
          </span>
        </div>
      </div>

      <div className="mx-5 border-t border-dashed border-line" />

      <div className="bg-sun/50 px-5 py-4">
        <p className="text-xs font-semibold text-muted">Tu código de invitación</p>
        {entry.referralCode ? (
          <>
            <p className="mt-1 break-all font-mono text-sm font-semibold tracking-wide text-ink">
              {entry.referralCode}
            </p>
            <p className="mt-2 text-xs leading-5 text-muted">
              Invita a tus compañeros a sumarse a la lista fundadora.
            </p>
          </>
        ) : (
          <p className="mt-1 text-xs leading-5 text-muted">
            No hay un enlace de invitación disponible para este registro.
          </p>
        )}
      </div>

      {entry.referralCode && (
        <div className="space-y-2.5 px-5 py-4">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noreferrer"
            className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#25D366] px-4 text-sm font-bold text-[#10251A] transition hover:brightness-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action"
          >
            <MessageCircle aria-hidden="true" className="size-4" />
            Compartir por WhatsApp
          </a>
          <button
            type="button"
            onClick={copyInviteLink}
            className="flex h-12 w-full items-center justify-center gap-2 rounded-lg border border-line bg-white px-4 text-sm font-semibold text-ink transition hover:bg-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action"
          >
            {copied ? (
              <Check aria-hidden="true" className="size-4 text-action" />
            ) : (
              <Copy aria-hidden="true" className="size-4" />
            )}
            {copied ? '¡Enlace copiado!' : 'Copiar enlace de invitación'}
          </button>
          {copyError && (
            <p role="alert" className="break-all text-xs leading-5 text-red-700">
              No se pudo copiar automáticamente. Copia este enlace: {inviteUrl}
            </p>
          )}
        </div>
      )}
    </div>
  )
}

function RegistrationStatus({
  flow,
  code,
  setCode,
  cooldown,
  isVerifying,
  isResending,
  onVerify,
  onResend,
  onChangeEmail,
}: {
  flow: Extract<FlowState, { type: 'loading' | 'otp' }>
  code: string
  setCode: (code: string) => void
  cooldown: number
  isVerifying: boolean
  isResending: boolean
  onVerify: () => void
  onResend: () => void
  onChangeEmail: () => void
}) {
  if (flow.type === 'loading') {
    return (
      <section
        id="waitlist-state"
        className="mx-auto max-w-3xl scroll-mt-6 px-5 pb-16 sm:px-8 lg:px-12"
        role="status"
      >
        <div className="rounded-2xl border border-line bg-white p-6 sm:p-8">
          <LoaderCircle aria-hidden="true" className="size-6 animate-spin text-action" />
          <h2 className="mt-4 font-display text-2xl font-bold text-ink">
            Estamos preparando tu código.
          </h2>
          <p className="mt-2 text-sm leading-6 text-muted">
            Enviaremos un código de seis dígitos a {maskEmail(flow.email)}.
          </p>
        </div>
      </section>
    )
  }

  return (
    <section
      id="waitlist-state"
      className="mx-auto max-w-3xl scroll-mt-6 px-5 pb-16 sm:px-8 lg:px-12"
    >
      <div className="rounded-2xl border border-line bg-white p-6 sm:p-8">
        <p className="text-xs font-bold uppercase tracking-[0.14em] text-action">
          Verificación de correo
        </p>
        <h2 className="mt-2 font-display text-2xl font-bold text-ink sm:text-3xl">
          Revisa tu correo.
        </h2>
        <p className="mt-2 text-sm leading-6 text-muted">
          Escribe el código que enviamos a{' '}
          <span className="font-semibold text-ink">{flow.maskedEmail}</span>. La universidad
          detectada es <span className="font-semibold text-ink">{flow.university}</span>.
          Revisa también la carpeta de spam.
        </p>

        <div className="mt-6">
          <OtpInput value={code} onChange={setCode} disabled={isVerifying} />
        </div>

        {flow.error && (
          <p role="alert" className="mt-3 text-sm font-medium text-red-700">
            {flow.error}
          </p>
        )}

        <button
          type="button"
          onClick={onVerify}
          disabled={code.length !== 6 || isVerifying}
          className="mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-action px-5 text-sm font-bold text-white transition hover:bg-action/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action disabled:cursor-not-allowed disabled:opacity-55"
        >
          {isVerifying ? (
            <>
              <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
              Confirmando
            </>
          ) : (
            <>
              Confirmar mi lugar
              <ArrowRight aria-hidden="true" className="size-4" />
            </>
          )}
        </button>

        <div className="mt-5 flex flex-col items-center justify-between gap-3 text-sm sm:flex-row">
          <button
            type="button"
            onClick={onChangeEmail}
            className="font-semibold text-muted underline decoration-line underline-offset-4 transition hover:text-ink"
          >
            Usar otro correo
          </button>
          <button
            type="button"
            onClick={onResend}
            disabled={cooldown > 0 || isResending}
            className="inline-flex items-center gap-2 font-semibold text-action transition hover:text-action/80 disabled:cursor-not-allowed disabled:text-muted"
          >
            {isResending && (
              <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
            )}
            {cooldown > 0
              ? `Reenviar código en ${cooldown}s`
              : isResending
                ? 'Enviando código'
                : 'Reenviar código'}
          </button>
        </div>
      </div>
    </section>
  )
}

export default function WaitlistLanding() {
  const [flow, setFlow] = useState<FlowState>({
    type: 'form',
    error: null,
    origin: null,
  })
  const [stats, setStats] = useState<WaitlistStats | null>(null)
  const [statsLoading, setStatsLoading] = useState(true)
  const [statsError, setStatsError] = useState<string | null>(null)
  const [code, setCode] = useState('')
  const [cooldown, setCooldown] = useState(45)
  const [isVerifying, setIsVerifying] = useState(false)
  const [isResending, setIsResending] = useState(false)

  const loadStats = useCallback(async () => {
    setStatsLoading(true)
    setStatsError(null)
    try {
      setStats(await getWaitlistStats())
    } catch {
      setStatsError('No pudimos cargar los datos ahora.')
    } finally {
      setStatsLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadStats()
  }, [loadStats])

  useEffect(() => {
    if (flow.type !== 'otp' || cooldown <= 0) return
    const timeout = window.setTimeout(
      () => setCooldown((remaining) => Math.max(0, remaining - 1)),
      1000,
    )
    return () => window.clearTimeout(timeout)
  }, [cooldown, flow.type])

  useEffect(() => {
    if (flow.type !== 'otp') return
    document.getElementById('waitlist-state')?.scrollIntoView({
      behavior: 'smooth',
      block: 'center',
    })
  }, [flow.type])

  async function requestOtp(name: string, email: string, origin: FormOrigin) {
    const invitedBy = new URLSearchParams(window.location.search).get('ref')
    setFlow({ type: 'loading', name, email })
    setCode('')
    try {
      const response = await registerWaitlist({
        name,
        email,
        isAdult: true,
        ...(invitedBy ? { referralCode: invitedBy } : {}),
      })

      if (response.status === 'ALREADY_VERIFIED') {
        if (response.position === null) {
          setFlow({
            type: 'form',
            origin,
            name,
            email,
            error: 'Tu correo ya está verificado, pero no pudimos recuperar tu puesto.',
          })
          return
        }
        setFlow({
          type: 'confirmed',
          entry: {
            position: response.position,
            university: response.university,
            referralCode: response.referralCode,
            remainingSpots: response.remainingSpots,
            totalCapacity: stats?.totalCapacity ?? null,
          },
        })
        void loadStats()
        return
      }

      setCooldown(45)
      setFlow({
        type: 'otp',
        name,
        email,
        maskedEmail: response.maskedEmail,
        university: response.university,
        invitedBy,
        error: null,
      })
    } catch (error) {
      setFlow({
        type: 'form',
        origin,
        name,
        email,
        error: getApiErrorMessage(error, 'No pudimos enviar el código. Inténtalo de nuevo.'),
      })
    }
  }

  async function verifyCode() {
    if (flow.type !== 'otp' || code.length !== 6) return
    const currentFlow = flow
    setIsVerifying(true)
    setFlow({ ...currentFlow, error: null })
    try {
      const result = await verifyWaitlist(currentFlow.email, code)
      setFlow({
        type: 'confirmed',
        entry: {
          position: result.position,
          university: result.university,
          referralCode: result.referralCode,
          remainingSpots: result.remainingSpots,
          totalCapacity: result.totalCapacity,
        },
      })
      setCode('')
      void loadStats()
    } catch (error) {
      setFlow({
        ...currentFlow,
        error: getApiErrorMessage(error, 'El código no es válido o expiró. Inténtalo de nuevo.'),
      })
    } finally {
      setIsVerifying(false)
    }
  }

  async function resendCode() {
    if (flow.type !== 'otp' || cooldown > 0 || isResending) return
    const currentFlow = flow
    setIsResending(true)
    setFlow({ ...currentFlow, error: null })
    try {
      const response = await registerWaitlist({
        name: currentFlow.name,
        email: currentFlow.email,
        isAdult: true,
        ...(currentFlow.invitedBy ? { referralCode: currentFlow.invitedBy } : {}),
      })

      if (response.status === 'ALREADY_VERIFIED' && response.position !== null) {
        setFlow({
          type: 'confirmed',
          entry: {
            position: response.position,
            university: response.university,
            referralCode: response.referralCode,
            remainingSpots: response.remainingSpots,
            totalCapacity: stats?.totalCapacity ?? null,
          },
        })
        void loadStats()
        return
      }

      setCooldown(45)
      setFlow({
        ...currentFlow,
        maskedEmail: response.maskedEmail,
        university: response.university,
        error:
          response.status === 'ALREADY_VERIFIED'
            ? 'El backend confirmó este correo, pero no devolvió tu puesto. Inténtalo de nuevo.'
            : null,
      })
    } catch (error) {
      setFlow({
        ...currentFlow,
        error: getApiErrorMessage(
          error,
          'No pudimos reenviar el código. Espera un momento e inténtalo de nuevo.',
        ),
      })
    } finally {
      setIsResending(false)
    }
  }

  function changeEmail() {
    setCode('')
    setFlow({ type: 'form', error: null, origin: null })
  }

  const formVisible = flow.type === 'form'
  const formError = flow.type === 'form' ? flow.error : null
  const registrationPending = flow.type === 'loading'

  return (
    <main className="min-h-svh overflow-hidden">
      <Header />

      <section
        id="unirme"
        className="mx-auto grid w-full max-w-6xl items-center gap-7 px-5 pb-10 pt-4 sm:gap-10 sm:px-8 sm:pb-20 sm:pt-14 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16 lg:px-12 lg:pb-24 lg:pt-16"
      >
        <div>
          <p className="mb-4 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-action">
            <span className="size-2 rounded-full bg-action" />
            Una comunidad para universitarios
          </p>
          <h1 className="max-w-2xl font-display text-[2.35rem] font-bold leading-[1.04] tracking-[-0.045em] text-ink sm:text-6xl lg:text-[4.25rem]">
            Tu gente está
            <br className="hidden sm:block" />{' '}
            <span className="text-coral">en el campus.</span>
          </h1>
          <p className="mt-4 max-w-xl text-[0.95rem] leading-6 text-muted sm:mt-6 sm:text-lg sm:leading-8">
            Una comunidad privada de estudiantes en RD para hacer amistades, estudiar, armar planes o conocer a alguien.
            Solo estudiantes verificados con correo universitario.
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 sm:mt-6 sm:gap-y-3">
            <span className="inline-flex items-center gap-2 rounded-full bg-soft px-3 py-1.5 text-xs font-semibold text-action">
              <ShieldCheck aria-hidden="true" className="size-4" />
              Acceso con correo .edu.do
            </span>
            <span className="inline-flex items-center gap-2 text-xs text-muted">
              <LockKeyhole aria-hidden="true" className="size-3.5" />
              Tu correo no se muestra en tu perfil
            </span>
          </div>
          <div className="mt-4 sm:mt-6">
            <p className="text-xs font-semibold text-ink">Aquí caben:</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {interestTags.map(({ label, tone }) => (
                <span
                  key={label}
                  className={`rounded-full px-3 py-1.5 text-xs font-semibold text-ink ${tone}`}
                >
                  {label}
                </span>
              ))}
            </div>
          </div>
          <a
            href="#como-funciona"
            className="mt-8 hidden items-center gap-2 text-sm font-semibold text-action transition hover:gap-3 sm:inline-flex"
          >
            Conoce cómo funciona
            <ArrowDown aria-hidden="true" className="size-4" />
          </a>
        </div>

        <div className="mx-auto w-full max-w-lg">
          {formVisible ? (
            <>
              <div className="rounded-2xl border border-line bg-white p-4 sm:p-7">
                <div className="mb-3">
                  <h2 className="font-display text-xl font-bold tracking-tight text-ink sm:text-2xl">
                    Entra con tu correo universitario.
                  </h2>
                  <p className="mt-1 text-xs leading-5 text-muted sm:text-sm">
                    Un primer paso para sumarte al grupo fundador.
                  </p>
                </div>
                <WaitlistSignupForm
                  id="hero-signup"
                  origin="hero"
                  initialName={flow.type === 'form' && flow.origin === 'hero' ? flow.name : undefined}
                  initialEmail={flow.type === 'form' && flow.origin === 'hero' ? flow.email : undefined}
                  error={formError && flow.origin === 'hero' ? formError : null}
                  onSubmit={requestOtp}
                />
              </div>
              <SpotsIndicator stats={stats} loading={statsLoading} />
            </>
          ) : flow.type === 'confirmed' ? (
            <ConfirmationPass entry={flow.entry} />
          ) : (
            <div className="rounded-2xl border border-line bg-white p-6 sm:p-8">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-action">
                {registrationPending ? 'Un momento' : 'Tu registro'}
              </p>
              <h2 className="mt-2 font-display text-2xl font-bold text-ink">
                {registrationPending
                  ? 'Estamos preparando tu código.'
                  : 'Revisa tu correo para continuar.'}
              </h2>
              <p className="mt-2 text-sm leading-6 text-muted">
                {flow.type === 'loading'
                  ? `Enviaremos un código a ${maskEmail(flow.email)}.`
                  : `Enviamos un código a ${flow.maskedEmail}.`}
              </p>
              {flow.type === 'otp' && (
                <a
                  href="#waitlist-state"
                  className="mt-5 inline-flex h-11 items-center gap-2 font-semibold text-action"
                >
                  Introducir código <ChevronRight aria-hidden="true" className="size-4" />
                </a>
              )}
            </div>
          )}
        </div>
      </section>

      {flow.type === 'loading' || flow.type === 'otp' ? (
        <RegistrationStatus
          flow={flow}
          code={code}
          setCode={setCode}
          cooldown={cooldown}
          isVerifying={isVerifying}
          isResending={isResending}
          onVerify={verifyCode}
          onResend={resendCode}
          onChangeEmail={changeEmail}
        />
      ) : null}

      <section className="bg-soft/70">
        <div className="mx-auto grid max-w-6xl gap-8 px-5 py-11 sm:px-8 sm:py-20 lg:grid-cols-[0.75fr_1.25fr] lg:gap-16 lg:px-12 lg:py-24">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-action">
              Una comunidad, no un catálogo
            </p>
            <h2 className="mt-3 max-w-md font-display text-3xl font-bold leading-tight tracking-tight text-ink sm:text-4xl">
              La vida universitaria se vive mejor en compañía.
            </h2>
          </div>
          <div className="grid gap-7 sm:grid-cols-3 sm:gap-6">
            {valueProps.map((item, index) => (
              <article
                key={item.title}
                className={`border-t pt-4 ${valueTones[index]}`}
              >
                <span className="font-display text-sm font-bold">
                  0{index + 1}
                </span>
                <h3 className="mt-3 font-display text-lg font-bold text-ink sm:mt-5">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-muted">{item.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-[#F7F0E3]">
        <div className="mx-auto max-w-6xl px-5 py-11 sm:px-8 sm:py-20 lg:px-12 lg:py-24">
          <div className="grid gap-8 lg:grid-cols-[0.72fr_1.28fr] lg:gap-16">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-action">
                Ideas, no eventos publicados
              </p>
              <h2 className="mt-3 max-w-sm font-display text-3xl font-bold leading-tight tracking-tight text-ink sm:text-4xl">
                Así se ve un martes cualquiera.
              </h2>
              <p className="mt-4 max-w-md text-sm leading-6 text-muted">
                Son ejemplos de los planes que podrían empezar en tu campus; todavía no son actividades disponibles.
              </p>
            </div>
            <div className="divide-y divide-line border-y border-line">
              {plans.map((plan) => {
                const Icon = plan.icon
                return (
                  <article
                    key={plan.number}
                    className="grid grid-cols-[2.5rem_1fr_auto] items-start gap-3 py-4 sm:grid-cols-[3rem_1fr_auto] sm:gap-5 sm:py-6"
                  >
                    <span className="pt-1 font-display text-sm font-bold text-action">
                      {plan.number}
                    </span>
                    <div>
                      <h3 className="font-display text-lg font-bold text-ink sm:text-xl">
                        {plan.title}
                      </h3>
                      <p className="mt-1 max-w-lg text-sm leading-6 text-muted">
                        {plan.description}
                      </p>
                    </div>
                    <span
                      className={`mt-1 flex size-10 items-center justify-center rounded-full ${plan.tone}`}
                    >
                      <Icon aria-hidden="true" className="size-4" />
                    </span>
                  </article>
                )
              })}
            </div>
          </div>
        </div>
      </section>

      <section id="como-funciona" className="bg-sky/60">
        <div className="mx-auto grid max-w-6xl gap-7 px-5 py-11 sm:gap-10 sm:px-8 sm:py-20 lg:grid-cols-[0.75fr_1.25fr] lg:gap-16 lg:px-12 lg:py-24">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-action">
              Empezar es sencillo
            </p>
            <h2 className="mt-3 max-w-sm font-display text-3xl font-bold leading-tight tracking-tight text-ink sm:text-4xl">
              Entrar toma tres pasos.
            </h2>
            <div className="mt-8 border-l-2 border-action pl-4">
              <h3 className="font-display text-lg font-bold text-ink">
                Tú decides quién te ve.
              </h3>
              <p className="mt-2 text-sm leading-6 text-muted">
                El correo sirve para verificarte, no para mostrarlo. Tu dirección y tu puesto no aparecen en el ranking público.
              </p>
            </div>
          </div>
          <ol className="space-y-0">
            {steps.map((step, index) => (
              <li
                key={step.number}
                className={`grid grid-cols-[3rem_1fr] gap-4 py-5 ${
                  index < steps.length - 1 ? 'border-b border-[#C6D3C8]' : ''
                }`}
              >
                <span className="font-display text-sm font-bold text-action">
                  {step.number}
                </span>
                <div>
                  <h3 className="font-display text-lg font-bold text-ink">{step.title}</h3>
                  <p className="mt-1 text-sm leading-6 text-muted">{step.description}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section
        id="universidades"
        className="mx-auto grid max-w-6xl gap-8 px-5 py-11 sm:px-8 sm:py-20 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16 lg:px-12 lg:py-24"
      >
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-action">
            Una lista que crece desde el campus
          </p>
          <h2 className="mt-3 max-w-md font-display text-3xl font-bold leading-tight tracking-tight text-ink sm:text-4xl">
            Haz que tu universidad llegue primero.
          </h2>
          <p className="mt-4 max-w-md text-sm leading-6 text-muted">
            El ranking se actualiza con los correos verificados. No mostramos direcciones ni datos personales.
          </p>
          {stats && (
            <p className="mt-6 font-display text-2xl font-bold tabular-nums text-ink">
              {formatCount(stats.verifiedCount)}
              <span className="ml-2 font-sans text-sm font-medium text-muted">
                estudiantes verificados
              </span>
            </p>
          )}
        </div>
        <UniversityRanking
          universities={stats?.universities ?? []}
          loading={statsLoading}
          error={statsError}
        />
      </section>

      <section className="bg-action text-white">
        <div className="mx-auto grid max-w-6xl gap-7 px-5 py-11 sm:gap-8 sm:px-8 sm:py-20 lg:grid-cols-[1fr_0.85fr] lg:items-center lg:gap-16 lg:px-12 lg:py-24">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-white/70">
              El grupo fundador empieza aquí
            </p>
            <h2 className="mt-3 max-w-xl font-display text-3xl font-bold leading-tight tracking-tight sm:text-5xl">
              Sé parte del grupo fundador.
            </h2>
            <p className="mt-4 max-w-lg text-sm leading-6 text-white/80 sm:text-base">
              Reserva tu lugar con tu correo universitario. Te avisaremos cuando CampusRD esté listo para abrir.
            </p>
          </div>
          <div>
            {formVisible ? (
              <div className="rounded-2xl bg-white p-5 text-ink sm:p-7">
                <WaitlistSignupForm
                  id="closing-signup"
                  origin="closing"
                  initialName={flow.type === 'form' && flow.origin === 'closing' ? flow.name : undefined}
                  initialEmail={flow.type === 'form' && flow.origin === 'closing' ? flow.email : undefined}
                  error={formError && flow.origin === 'closing' ? formError : null}
                  onSubmit={requestOtp}
                />
              </div>
            ) : flow.type === 'confirmed' ? (
              <div className="rounded-2xl border border-white/25 bg-white/10 p-6">
                <CheckCircle2 aria-hidden="true" className="size-6" />
                <h3 className="mt-3 font-display text-xl font-bold">
                  Tu lugar está reservado: #{formatCount(flow.entry.position)}.
                </h3>
                <p className="mt-2 text-sm leading-6 text-white/80">
                  Comparte el pase de arriba con tus compañeros.
                </p>
              </div>
            ) : (
              <div className="rounded-2xl border border-white/25 bg-white/10 p-6">
                <p className="text-sm font-semibold">
                  {registrationPending ? 'Enviando tu código…' : 'Ya enviamos tu código.'}
                </p>
                <p className="mt-2 text-sm leading-6 text-white/80">
                  {flow.type === 'otp'
                    ? `Confirma tu correo ${flow.maskedEmail} para reservar tu lugar.`
                    : `Enviaremos un código a ${maskEmail(flow.email)}.`}
                </p>
                {flow.type === 'otp' && (
                  <a href="#waitlist-state" className="mt-4 inline-flex items-center gap-2 text-sm font-bold">
                    Continuar verificación <ArrowRight aria-hidden="true" className="size-4" />
                  </a>
                )}
              </div>
            )}
          </div>
        </div>
      </section>

      <footer className="mx-auto flex max-w-6xl flex-col gap-5 px-5 py-7 text-sm text-muted sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-12">
        <a href="/" aria-label="CampusRD, inicio">
          <CampusLogo size="small" />
        </a>
        <nav aria-label="Enlaces del pie" className="flex flex-wrap gap-x-5 gap-y-2">
          <a href="/privacy" className="transition hover:text-ink">
            Privacidad
          </a>
          <a href="/terms" className="transition hover:text-ink">
            Términos
          </a>
          <a href="#como-funciona" className="transition hover:text-ink">
            Cómo funciona
          </a>
        </nav>
        <p className="text-xs">Hecho con intención por estudiantes y para estudiantes</p>
      </footer>
    </main>
  )
}
