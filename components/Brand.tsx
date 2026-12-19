import { brandName } from "@/lib/data";

export function Wordmark() {
  return (
    <svg viewBox="0 0 222 50" className="wordmark" role="img" aria-label={brandName}>
      <g fill="currentColor">
        <path d="M0 6h29l.5 9h-1.2Q27 8 19 8h-8v16h6q6 0 6-6h1.3v14H23q0-6-6-6h-6v15q0 3 3 3h6q8 0 11-9h1.3L30 46H0v-1.3q5 0 5-4V11q0-3.7-5-3.7Z" />
        <path d="M60 7v10h-1.4C57 5 40 3 40 14c0 10 23 10 23 21 0 12-15 15-26 9V33h1.4C40 49 58 48 58 38c0-10-22-10-22-22C36 6 49 2 60 7Z" />
        <path d="M66 6h16v1.3q-5 0-5 4V24h21V11.3q0-4-5-4V6h16v1.3q-5 0-5 4v29.4q0 4 5 4V46H93v-1.3q5 0 5-4V26H77v14.7q0 4 5 4V46H66v-1.3q5 0 5-4V11.3q0-4-5-4Z" />
        {[108, 148].map(x => (
          <path key={x} transform={`translate(${x} 29)`} fillRule="evenodd"
            d="M0 17v-1.3q4 0 6-5L20-24h1.6L36 11q2 4.7 6 4.7V17H25v-1.3q6 0 4-5L26 3H11l-3 8q-1.7 4.7 5 4.7V17ZM11.8 1h13.4L18.5-16Z" />
        ))}
        <path d="M190 6h17v1.3q-6 0-6 4V41q0 3 3 3h6q8 0 10.5-10h1.4L220 46h-30v-1.3q5 0 5-4V11.3q0-4-5-4Z" />
      </g>
      <path fill="var(--accent)" d="M148 3q1 9 8 10-7 1-8 10-1-9-8-10 7-1 8-10Z"/>
    </svg>
  );
}

export function Motif() {
  return (
    <svg aria-hidden="true" viewBox="-16 -16 32 32" width="24" height="24" fill="none" stroke="currentColor">
      {[0,45,90,135].map(angle => <path key={angle} transform={`rotate(${angle})`}
        d="M0-15Q8-6 0 0Q-8-6 0-15ZM0 15Q8 6 0 0Q-8 6 0 15Z" />)}
    </svg>
  );
}

export function WhatsApp() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" width="24" height="24" fill="currentColor">
      <path fillRule="evenodd" d="M12 1a11 11 0 0 0-9.55 16.46L1 23l5.68-1.48A11 11 0 1 0 12 1Zm0 1.8a9.2 9.2 0 1 1-4.76 17.07l-.32-.19-3.4.88.91-3.32-.22-.35A9.2 9.2 0 0 1 12 2.8Z"/>
      <path d="M8 6.9c-.41 0-1.6 1.1-1.6 2.6 0 2.4 3.8 7.5 8.4 7.8 1.2.08 2.7-.72 2.9-1.8.1-.6.19-1-.22-1.2l-2.65-1.23c-.4-.2-.6.06-.85.4l-.87 1.04c-.18.2-.42.23-.75.05a8.4 8.4 0 0 1-3.3-3.07c-.19-.33.09-.53.29-.76.35-.41.9-.89.69-1.47l-.94-2.15C8.93 6.8 8.44 6.9 8 6.9Z"/>
    </svg>
  );
}
