const PATHS = {
  home: "M12 2.6 2 11.3l1.5 1.7 1-.9V20a1 1 0 0 0 1 1H10v-6h4v6h4.5a1 1 0 0 0 1-1v-7.9l1 .9 1.5-1.7-10-8.7Z",
  user: "M12 12a4.6 4.6 0 1 0 0-9.2 4.6 4.6 0 0 0 0 9.2ZM3.5 21.2c0-4.3 3.7-7.2 8.5-7.2s8.5 2.9 8.5 7.2h-17Z",
  wrench: "M13.6 7a5.2 5.2 0 0 1 7-3.4l-3.2 3.2.5 2.3 2.3.5 3-3.2a5.2 5.2 0 0 1-7 6.2l-8 8a2.7 2.7 0 0 1-3.8-3.8l8-8A5.2 5.2 0 0 1 13.6 7Z",
  calendar: "M7 2h2.2v2h5.6V2H17v2h2a2 2 0 0 1 2 2v13.5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2V2ZM5.2 9.5v9.8h13.6V9.5H5.2ZM7.5 12h3v2.2h-3V12ZM13.5 12h3v2.2h-3V12ZM7.5 15.6h3v2.2h-3v-2.2ZM13.5 15.6h3v2.2h-3v-2.2Z",
  calendarCheck: "M7 2h2.2v2h5.6V2H17v2h2a2 2 0 0 1 2 2v13.5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2V2ZM5 7.8v1.6h14V7.8H5ZM7.7 15l3.3 3.3 5.4-5.4-1.4-1.4-4 4-1.9-1.9L7.7 15Z",
  wallet: "M18 3.8H5.6A2.6 2.6 0 0 0 3 6.4v11.2a2.6 2.6 0 0 0 2.6 2.6H19a2 2 0 0 0 2-2V9.3a2 2 0 0 0-2-2H5.6a.9.9 0 0 1 0-1.8H18V3.8ZM16.5 12a1.7 1.7 0 1 1 0 3.4 1.7 1.7 0 0 1 0-3.4Z",
  star: "m12 2.5 2.9 6.1 6.7.9-4.9 4.6 1.3 6.6-6-3.2-6 3.2 1.3-6.6L2.4 9.5l6.7-.9L12 2.5Z",
  bell: "M12 2a1.6 1.6 0 0 1 1.6 1.6v.5a6.5 6.5 0 0 1 4.9 6.3V15l2 3h-17l2-3v-4.6a6.5 6.5 0 0 1 4.9-6.3v-.5A1.6 1.6 0 0 1 12 2ZM9.3 19.5h5.4a2.7 2.7 0 0 1-5.4 0Z",
  settings: "M10.2 2h3.6l.6 2.6 1.7.7 2.3-1.4 2.5 2.5-1.4 2.3.7 1.7 2.6.6v2l-2.6.6-.7 1.7 1.4 2.3-2.5 2.5-2.3-1.4-1.7.7-.6 2.6h-3.6l-.6-2.6-1.7-.7-2.3 1.4-2.5-2.5 1.4-2.3-.7-1.7L1.2 13v-2l2.6-.6.7-1.7-1.4-2.3 2.5-2.5 2.3 1.4 1.7-.7.6-2.6ZM12 8.6a3.4 3.4 0 1 0 0 6.8 3.4 3.4 0 0 0 0-6.8Z",
  chart: "M3 14.5a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1V21H3v-6.5ZM8.7 11a1 1 0 0 1 1-1h1.6a1 1 0 0 1 1 1v10H8.7V11ZM14 7.5a1 1 0 0 1 1-1h1a1 1 0 0 1 1 1V21h-3V7.5ZM18.6 4a1 1 0 0 1 1-1h1a1 1 0 0 1 1 1v17h-3V4Z",
  moneyBag: "M9 1.8h6a.8.8 0 0 1 .7 1.2l-1.5 3H9.8L8.3 3A.8.8 0 0 1 9 1.8ZM9.3 7.3h5.4c3.3 2.3 6 6.4 6 9.7 0 3.3-2.2 5.2-5.4 5.2H8.7c-3.2 0-5.4-1.9-5.4-5.2 0-3.3 2.7-7.4 6-9.7Z",
};

/** Solid icons of the provider menu and dashboard. The outline ones are in the admin's Icon. */
export default function FilledIcon({ name, size = 20, className }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} className={className} fill="currentColor" fillRule="evenodd" aria-hidden="true" focusable="false">
      <path d={PATHS[name]} />
      {name === "moneyBag" && <path d="M9 11h6M9 13.3h6M9 11h1.6a2.3 2.3 0 0 1 0 4.6H9l3.6 3.6" fill="none" stroke="#fff" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />}
    </svg>
  );
}
