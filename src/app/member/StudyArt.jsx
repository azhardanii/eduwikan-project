export function StudyArt() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 418 232"
      fill="none"
      className="pointer-events-none absolute bottom-2 right-0 h-auto w-[40%] max-[360px]:hidden sm:bottom-0 sm:h-full sm:w-[45%]"
      preserveAspectRatio="xMidYMid meet"
    >
      <defs>
        <linearGradient id="glass" x2="1" y2="1">
          <stop stopColor="#fff" />
          <stop offset="1" stopColor="#d6e4fb" />
        </linearGradient>
        <linearGradient id="gold" x2="1" y2="1">
          <stop stopColor="#ffe77d" />
          <stop offset=".65" stopColor="#ffd32a" />
          <stop offset="1" stopColor="#e9b806" />
        </linearGradient>
        <pattern id="dots" width="11" height="11" patternUnits="userSpaceOnUse">
          <circle cx="3" cy="3" r="1.2" fill="#fff" opacity=".28" />
        </pattern>
      </defs>
      <g transform="rotate(-22 207 127)" stroke="#fff" strokeOpacity=".16">
        <ellipse cx="207" cy="126" rx="194" ry="69" />
        <ellipse cx="207" cy="126" rx="158" ry="112" />
      </g>
      <path fill="url(#dots)" d="M52 47h88v56H52zm248 106h85v40h-85z" />
      <ellipse cx="215" cy="201" rx="143" ry="11" fill="#091f42" opacity=".5" />
      <g transform="translate(117 44) skewX(-9)">
        <rect x="4" y="5" width="216" height="146" rx="12" fill="#061937" />
        <rect width="216" height="146" rx="12" fill="#8baad4" />
        <rect x="2" y="2" width="212" height="143" rx="10" fill="#0a2148" />
        <rect x="9" y="9" width="198" height="127" rx="5" fill="url(#glass)" />
        <path d="M9 14a5 5 0 015-5h188a5 5 0 015 5v13H9z" fill="#c3d4eb" />
        {[18, 25, 32].map((x) => (
          <circle key={x} cx={x} cy="18" r="2.3" fill="#6684ae" />
        ))}
        <rect x="21" y="39" width="46" height="87" rx="5" fill="#163774" />
        {[49, 65, 81, 97, 113].map((y, i) => (
          <rect
            key={y}
            x="29"
            y={y}
            width={i === 4 ? 18 : 28}
            height="5"
            rx="2.5"
            fill={i === 0 ? '#ffd32a' : '#7599ce'}
          />
        ))}
        <rect x="78" y="39" width="117" height="87" rx="5" fill="white" />
        <path stroke="#d7e3f5" d="M87 65h97M87 81h97M87 97h97M87 113h97" />
        {[17, 31, 23, 42, 54].map((h, i) => (
          <rect
            key={h}
            x={91 + i * 19}
            y={113 - h}
            width="11"
            height={h}
            rx="2"
            fill={i === 4 ? 'url(#gold)' : '#426aaa'}
          />
        ))}
        <path
          d="m91 82 22-17 21 8 38-25m-12 0h12v11"
          stroke="#0D2D5C"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
      <path d="M55 190h290l-11 8a12 12 0 0 1-7 2H72q-12 0-17-10" fill="#8aa6cb" />
      <path d="M55 190h290" stroke="#f0f6ff" strokeWidth="4" strokeLinecap="round" />
      <rect x="176" y="188" width="43" height="5" rx="2" fill="#6c90bf" />
      <g transform="translate(57 95) rotate(-12)">
        <rect width="62" height="68" rx="9" y="5" fill="#0a2148" opacity=".4" />
        <rect width="62" height="68" rx="9" fill="url(#gold)" />
        {[17, 32, 47].map((y) => (
          <g key={y}>
            <path d={`M10 ${y}l3 3 6-7`} stroke="#0a2148" strokeWidth="2.8" strokeLinecap="round" />
            <rect x="25" y={y - 3} width="26" height="4" rx="2" fill="#b78500" />
          </g>
        ))}
      </g>
      <g transform="translate(288 24) rotate(12)">
        <rect y="4" width="72" height="54" rx="13" fill="#143267" />
        <rect width="72" height="54" rx="13" fill="url(#gold)" />
        <path
          d="m29 15 19 12-19 12z"
          fill="#0a2148"
          stroke="#0a2148"
          strokeWidth="3"
          strokeLinejoin="round"
        />
      </g>
      <path d="M84 48v17m-8-9h16m253 51v18m-9-9h18" stroke="#FFD32A" strokeWidth="3" strokeLinecap="round" />
      <circle cx="256" cy="22" r="4" fill="#fff" />
      <circle cx="35" cy="136" r="4" fill="#ffd32a" />
    </svg>
  );
}
