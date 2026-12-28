interface CampusLogoProps {
  size?: 'small' | 'large'
}

export default function CampusLogo({ size = 'large' }: CampusLogoProps) {
  const markSize = size === 'small' ? 'size-8' : 'size-10'
  const iconSize = size === 'small' ? 'size-5' : 'size-7'
  const wordmarkSize = size === 'small' ? 'text-base' : 'text-xl'

  return (
    <span className="inline-flex items-center gap-2.5">
      <span
        className={`${markSize} flex shrink-0 items-center justify-center rounded-xl bg-sun`}
      >
        <svg
          aria-hidden="true"
          className={iconSize}
          viewBox="0 0 48 48"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M4.5 15.5 24 6l19.5 9.5L24 25 4.5 15.5Z"
            fill="#1F4A3D"
          />
          <path
            d="M12 20.1v8.2c0 3.2 5.4 5.8 12 5.8s12-2.6 12-5.8v-8.2l-12 5.8-12-5.8Z"
            fill="white"
            stroke="#1F4A3D"
            strokeLinejoin="round"
            strokeWidth="1.8"
          />
          <path
            d="M43.5 16v10.5"
            stroke="#1F4A3D"
            strokeLinecap="round"
            strokeWidth="1.8"
          />
          <circle cx="43.5" cy="28.2" r="1.7" fill="#1F4A3D" />
          <path
            d="M24 42c-3.2-2-6.7-4.5-6.7-7.2 0-2.4 3.1-3.8 6.7-.8 3.6-3 6.7-1.6 6.7.8 0 2.7-3.5 5.2-6.7 7.2Z"
            fill="#F3E3B5"
            stroke="#1F4A3D"
            strokeLinejoin="round"
            strokeWidth="1.5"
          />
        </svg>
      </span>
      <span className={`font-display ${wordmarkSize} font-bold tracking-tight text-ink`}>
        CampusRD
      </span>
    </span>
  )
}
