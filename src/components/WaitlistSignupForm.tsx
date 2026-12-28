import { ArrowRight, LoaderCircle, Mail, UserRound } from 'lucide-react'
import { useState, type FormEvent } from 'react'

export type FormOrigin = 'hero' | 'closing'

interface WaitlistSignupFormProps {
  id: string
  origin: FormOrigin
  initialName?: string
  initialEmail?: string
  loading?: boolean
  error?: string | null
  onSubmit: (name: string, email: string, origin: FormOrigin) => void
}

const universityEmailPattern = /^[^\s@]+@[^\s@]+\.edu\.do$/i

export default function WaitlistSignupForm({
  id,
  origin,
  initialName = '',
  initialEmail = '',
  loading = false,
  error,
  onSubmit,
}: WaitlistSignupFormProps) {
  const [email, setEmail] = useState(initialEmail)
  const [name, setName] = useState(initialName)
  const [showNameField, setShowNameField] = useState(Boolean(initialName))
  const [consented, setConsented] = useState(false)
  const [validationError, setValidationError] = useState<string | null>(null)
  const formError = validationError ?? error
  const emailId = `${id}-email`
  const consentId = `${id}-consent`
  const errorId = `${id}-error`

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setValidationError(null)
    const normalizedName = name.trim()
    const normalizedEmail = email.trim().toLowerCase()

    if (!universityEmailPattern.test(normalizedEmail)) {
      setValidationError('Usa un correo universitario terminado en .edu.do.')
      return
    }

    if (!showNameField) {
      setShowNameField(true)
      return
    }

    if (normalizedName.length < 2 || normalizedName.length > 80) {
      setValidationError('Escribe tu nombre (entre 2 y 80 caracteres).')
      return
    }

    onSubmit(normalizedName, normalizedEmail, origin)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {showNameField && (
        <div>
          <label htmlFor={`${id}-name`} className="mb-2 block text-sm font-semibold text-ink">
            ¿Cómo te llamas?
          </label>
          <div className="relative">
            <UserRound
              aria-hidden="true"
              className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted"
            />
            <input
              id={`${id}-name`}
              type="text"
              autoComplete="name"
              autoFocus
              placeholder="Tu nombre"
              value={name}
              onChange={(event) => {
                setName(event.target.value)
                setValidationError(null)
              }}
              minLength={2}
              maxLength={80}
              required
              disabled={loading}
              aria-invalid={Boolean(formError)}
              aria-describedby={formError ? errorId : undefined}
              className={`h-12 w-full rounded-lg border bg-white pl-11 pr-4 text-base text-ink outline-none transition placeholder:text-muted/70 focus:border-coral focus:ring-2 focus:ring-coral/20 disabled:opacity-60 ${
                formError ? 'border-red-600' : 'border-line'
              }`}
            />
          </div>
        </div>
      )}
      <div>
        <label htmlFor={emailId} className="mb-2 block text-sm font-semibold text-ink">
          Tu correo universitario
        </label>
        <div className="relative">
          <Mail
            aria-hidden="true"
            className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted"
          />
          <input
            id={emailId}
            type="email"
            autoComplete="email"
            inputMode="email"
            placeholder="matricula@uasd.edu.do"
            value={email}
            onChange={(event) => {
              setEmail(event.target.value)
              setValidationError(null)
            }}
            required
            disabled={loading}
            aria-invalid={Boolean(formError)}
            aria-describedby={formError ? errorId : `${id}-privacy`}
            className={`h-12 w-full rounded-lg border bg-white pl-11 pr-4 text-base text-ink outline-none transition placeholder:text-muted/70 focus:border-coral focus:ring-2 focus:ring-coral/20 disabled:opacity-60 ${
              formError ? 'border-red-600' : 'border-line'
            }`}
          />
        </div>
        <p id={`${id}-privacy`} className="mt-2 text-xs leading-5 text-muted">
          Tu correo solo sirve para verificarte. No será visible en tu perfil.
        </p>
      </div>

      <div>
        <label
          htmlFor={consentId}
          className="flex cursor-pointer items-start gap-3 text-sm leading-5 text-muted"
        >
          <input
            id={consentId}
            type="checkbox"
            checked={consented}
            onChange={(event) => setConsented(event.target.checked)}
            required
            disabled={loading}
            className="mt-0.5 size-4 shrink-0 accent-action focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-coral"
          />
          <span>
            Tengo 18 años o más y acepto el{' '}
            <a
              href="/privacy"
              className="font-semibold text-action underline underline-offset-2 hover:text-coral"
            >
              aviso de privacidad
            </a>
            .
          </span>
        </label>
      </div>

      {formError && (
        <p id={errorId} role="alert" className="text-sm font-medium text-red-700">
          {formError}
        </p>
      )}

      <button
        type="submit"
        disabled={loading || !consented}
        className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-action px-5 text-sm font-bold text-white transition hover:bg-coral focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-coral disabled:cursor-not-allowed disabled:opacity-55"
      >
        {loading ? (
          <>
            <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
            Enviando código
          </>
        ) : (
          <>
            {showNameField ? 'Enviar código' : 'Reservar mi lugar'}
            <ArrowRight aria-hidden="true" className="size-4" />
          </>
        )}
      </button>
    </form>
  )
}
