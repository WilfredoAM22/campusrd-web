import { useRef, type ClipboardEvent } from 'react'

interface OtpInputProps {
  value: string
  onChange: (value: string) => void
  disabled?: boolean
}

export default function OtpInput({
  value,
  onChange,
  disabled = false,
}: OtpInputProps) {
  const refs = useRef<Array<HTMLInputElement | null>>([])
  const digits = Array.from({ length: 6 }, (_, index) => value[index] ?? '')

  function setDigit(index: number, input: string) {
    const clean = input.replace(/\D/g, '')
    const next = digits.slice()

    if (clean.length > 1) {
      clean
        .slice(0, 6 - index)
        .split('')
        .forEach((digit, offset) => {
          next[index + offset] = digit
        })
      onChange(next.join(''))
      refs.current[Math.min(index + clean.length, 5)]?.focus()
      return
    }

    next[index] = clean
    onChange(next.join(''))
    if (clean && index < 5) refs.current[index + 1]?.focus()
  }

  function handlePaste(event: ClipboardEvent<HTMLInputElement>) {
    const pasted = event.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6)
    if (!pasted) return
    event.preventDefault()
    onChange(pasted)
    refs.current[Math.min(pasted.length, 5)]?.focus()
  }

  return (
    <div
      className="flex justify-between gap-1.5"
      role="group"
      aria-label="Código de verificación de seis dígitos"
    >
      {digits.map((digit, index) => (
        <input
          key={index}
          ref={(element) => {
            refs.current[index] = element
          }}
          aria-label={`Dígito ${index + 1}`}
          type="text"
          inputMode="numeric"
          autoComplete={index === 0 ? 'one-time-code' : 'off'}
          pattern="[0-9]*"
          maxLength={6}
          value={digit}
          disabled={disabled}
          onChange={(event) => setDigit(index, event.target.value)}
          onPaste={handlePaste}
          onKeyDown={(event) => {
            if (event.key === 'Backspace' && !digit && index > 0) {
              refs.current[index - 1]?.focus()
            }
            if (event.key === 'ArrowLeft' && index > 0) {
              refs.current[index - 1]?.focus()
            }
            if (event.key === 'ArrowRight' && index < 5) {
              refs.current[index + 1]?.focus()
            }
          }}
          className="h-12 min-w-0 flex-1 rounded-lg border border-line bg-paper text-center text-xl font-bold text-ink outline-none transition focus:border-coral focus:bg-white focus:ring-2 focus:ring-coral/20 disabled:opacity-60 sm:h-14"
        />
      ))}
    </div>
  )
}
