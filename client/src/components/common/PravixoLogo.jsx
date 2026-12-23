export function PravixoMark({ className = "h-8 w-auto", ...props }) {
  return (
    <svg
      viewBox="0 0 92 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
      {...props}
    >
      {/* Top-left geometric stem with concave curve extending into bottom-left */}
      <path
        d="M0 0H46V46C20 46 3 70 0 104V0Z"
        className="fill-[#111111] dark:fill-[#FDFDFD]"
      />
      {/* Bottom-left gold block with top-left concave cutout */}
      <path
        d="M0 104C1.5 97 3.5 91 6 86H46V120H0V104Z"
        fill="#E89609"
      />
      {/* Cream quarter-circle accent above gold */}
      <path
        d="M6 86C15 62 30 46 46 46V86H6Z"
        fill="#F6ECE3"
      />
      {/* Right crimson bowl of P */}
      <path
        d="M46 0C72 0 92 19 92 43C92 67 72 86 46 86V0Z"
        fill="#BC1224"
      />
    </svg>
  );
}

export function PravixoLogo({
  className = "h-8 w-auto",
  showWordmark = true,
  ...props
}) {
  if (!showWordmark) {
    return <PravixoMark className={className} {...props} />;
  }

  return (
    <svg
      viewBox="0 0 406 122"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role="img"
      aria-label="Pravixo"
      {...props}
    >
      {/* Geometric P Mark */}
      <path
        d="M0 0H46V46C20 46 3 70 0 104V0Z"
        className="fill-[#111111] dark:fill-[#FDFDFD]"
      />
      <path
        d="M0 104C1.5 97 3.5 91 6 86H46V120H0V104Z"
        fill="#E89609"
      />
      <path d="M6 86C15 62 30 46 46 46V86H6Z" fill="#F6ECE3" />
      <path
        d="M46 0C72 0 92 19 92 43C92 67 72 86 46 86V0Z"
        fill="#BC1224"
      />

      {/* Wordmark: r */}
      <path
        d="M102 56H116V66C120 59 126 55 135 55V69C123 69 116 75 116 88V120H102V56Z"
        className="fill-[#111111] dark:fill-[#FDFDFD]"
      />

      {/* Wordmark: a (geometric single-story) */}
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M196 56H182V63C177 57 170 54 162 54C144 54 132 68 132 88C132 108 144 121 162 121C170 121 177 118 182 112V120H196V56ZM164 108C153 108 146 100 146 88C146 76 153 67 164 67C175 67 182 76 182 88C182 100 175 108 164 108Z"
        className="fill-[#111111] dark:fill-[#FDFDFD]"
      />

      {/* Wordmark: v */}
      <path
        d="M202 56H218L232 98L246 56H262L239 120H225L202 56Z"
        className="fill-[#111111] dark:fill-[#FDFDFD]"
      />

      {/* Wordmark: i stem + crimson oval dot */}
      <ellipse cx="275" cy="37" rx="11" ry="9" fill="#BC1224" />
      <rect
        x="268"
        y="56"
        width="14"
        height="64"
        className="fill-[#111111] dark:fill-[#FDFDFD]"
      />

      {/* Wordmark: x */}
      <path
        d="M291 56H308L320 76L332 56H349L329 87L350 120H333L320 98L307 120H290L311 87L291 56Z"
        className="fill-[#111111] dark:fill-[#FDFDFD]"
      />

      {/* Wordmark: o */}
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M374 54.5C357.5 54.5 345 69 345 88C345 107 357.5 121.5 374 121.5C390.5 121.5 403 107 403 88C403 69 390.5 54.5 374 54.5ZM374 108C365.5 108 359 99.5 359 88C359 76.5 365.5 68 374 68C382.5 68 389 76.5 389 88C389 99.5 382.5 108 374 108Z"
        className="fill-[#111111] dark:fill-[#FDFDFD]"
      />
    </svg>
  );
}
