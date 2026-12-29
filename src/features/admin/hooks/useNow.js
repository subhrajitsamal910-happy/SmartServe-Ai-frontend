import { useEffect, useState } from "react";

/** Current time, refreshed so that "2 mins ago" labels stay correct. */
export default function useNow(interval = 30000) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), interval);
    return () => clearInterval(timer);
  }, [interval]);

  return now;
}
