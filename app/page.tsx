import ReservationApp from "./ReservationApp";
import { MARKUP } from "./markup";

export default function Page() {
  return (
    <>
      {/* The page itself is rendered on the server (fast first paint); ReservationApp wakes it up in the browser. */}
      <div dangerouslySetInnerHTML={{ __html: MARKUP }} />
      <ReservationApp />
    </>
  );
}
