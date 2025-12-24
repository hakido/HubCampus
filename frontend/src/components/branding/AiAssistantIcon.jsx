export default function AiAssistantIcon({ size = 32 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="text-teal-300"
    >
      <circle
        cx="12"
        cy="12"
        r="9"
        stroke="currentColor"
        strokeWidth="1.5"
        className="opacity-90"
      />

      {/* Neural nodes */}
      <circle cx="9" cy="10" r="1.25" fill="currentColor" />
      <circle cx="15" cy="10" r="1.25" fill="currentColor" />
      <circle cx="12" cy="14.5" r="1.25" fill="currentColor" />

      {/* Neural connections */}
      <path
        d="M9 10 L12 14.5 M15 10 L12 14.5"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
        className="opacity-80"
      />

      {/* Spark accent */}
      <path
        d="M12 5 L12 3 M16 7 L17.5 5.5 M8 7 L6.5 5.5"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
        className="opacity-70"
      />
    </svg>
  );
}
