export function InstagramIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

export function YoutubeIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17" />
      <path d="m10 15 5-3-5-3v6Z" />
    </svg>
  );
}

export function PremiereProIcon({ className = "h-12 w-12" }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 48 48"
      className={className}
      aria-hidden="true"
    >
      <rect x="2" y="2" width="44" height="44" rx="10" fill="#00005B" stroke="#9999FF" strokeWidth="1.5" strokeOpacity="0.45" />
      <text
        x="24"
        y="30.5"
        textAnchor="middle"
        fill="#9999FF"
        fontFamily="system-ui, -apple-system, 'Segoe UI', sans-serif"
        fontWeight="700"
        fontSize="19.5"
        letterSpacing="-0.5"
      >
        Pr
      </text>
    </svg>
  );
}

export function AfterEffectsIcon({ className = "h-12 w-12" }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 48 48"
      className={className}
      aria-hidden="true"
    >
      <rect x="2" y="2" width="44" height="44" rx="10" fill="#00005B" stroke="#9999FF" strokeWidth="1.5" strokeOpacity="0.45" />
      <text
        x="24"
        y="30.5"
        textAnchor="middle"
        fill="#9999FF"
        fontFamily="system-ui, -apple-system, 'Segoe UI', sans-serif"
        fontWeight="700"
        fontSize="19.5"
        letterSpacing="-0.5"
      >
        Ae
      </text>
    </svg>
  );
}

export function PhotoshopIcon({ className = "h-12 w-12" }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 48 48"
      className={className}
      aria-hidden="true"
    >
      <rect x="2" y="2" width="44" height="44" rx="10" fill="#001E36" stroke="#31A8FF" strokeWidth="1.5" strokeOpacity="0.45" />
      <text
        x="24"
        y="30.5"
        textAnchor="middle"
        fill="#31A8FF"
        fontFamily="system-ui, -apple-system, 'Segoe UI', sans-serif"
        fontWeight="700"
        fontSize="19.5"
        letterSpacing="-0.5"
      >
        Ps
      </text>
    </svg>
  );
}

export function FilmoraIcon({ className = "h-12 w-12" }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 48 48"
      className={className}
      aria-hidden="true"
    >
      <rect x="2" y="2" width="44" height="44" rx="10" fill="#091E24" stroke="#39D5B6" strokeWidth="1.5" strokeOpacity="0.45" />
      <path
        d="M17 15.5c0-.8.6-1.5 1.5-1.5h12.2c.6 0 1 .7.6 1.2l-5.6 6.8h-8.7v-6.5Z"
        fill="#6DF4D6"
      />
      <path
        d="M17 24h10.8c.6 0 1 .7.6 1.2l-9.9 10.6c-.5.5-1.5.2-1.5-.6V24Z"
        fill="#28BFA5"
      />
      <path
        d="M23.5 19.8 31 24l-5.2 5.4-4.7-4.8 2.4-4.8Z"
        fill="#3EE4C4"
        fillOpacity="0.92"
      />
    </svg>
  );
}
