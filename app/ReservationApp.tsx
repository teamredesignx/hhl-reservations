"use client";

import { useEffect } from "react";

/**
 * Starts the reservation form's behaviour (steps, checks, pickers, draft saving,
 * offline queue, submit) once the server-rendered page is on screen.
 * The logic lives in lib/reservation.ts and guards itself against running twice.
 */
export default function ReservationApp() {
  useEffect(() => {
    import("@/lib/reservation").then((m) => m.initReservation());
  }, []);
  return null;
}
