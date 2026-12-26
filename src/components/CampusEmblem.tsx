interface CampusEmblemProps {
  className?: string;
}

export function CampusEmblem({ className = 'w-6 h-6' }: CampusEmblemProps) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M16 4L27 8.5V16.2C27 22.1 22.2 26.7 16 28.5C9.8 26.7 5 22.1 5 16.2V8.5L16 4Z"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
      <path
        d="M16 10.5V22.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M10.5 13C12.3 12.1 14.2 12.2 16 13.2C17.8 12.2 19.7 12.1 21.5 13V19.6C19.7 18.8 17.8 18.9 16 19.8C14.2 18.9 12.3 18.8 10.5 19.6V13Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}
