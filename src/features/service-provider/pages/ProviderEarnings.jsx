import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import worker from "../../../assets/images/provider/earnings/earnings-provider.webp";
import growthArt from "../../../assets/images/provider/earnings/growth-arrow.webp";
import wallet from "../../../assets/images/provider/earnings/rupee-wallet.webp";
import bulb from "../../../assets/images/provider/earnings/tip-bulb.webp";
import EarningsCards from "../components/earnings/EarningsCards";
import EarningsDetails from "../components/earnings/EarningsDetails";
import { DayDialog, LifetimeDialog, MonthDialog } from "../components/earnings/EarningsDialog";
import EarningsOverview from "../components/earnings/EarningsOverview";
import MonthlySummary from "../components/earnings/MonthlySummary";
import { SETTINGS_ROUTE } from "../data/navigation";
import useProviderEarnings from "../hooks/useProviderEarnings";
import { inPeriod } from "../utils/earningsMetrics";
import p from "../styles/ProviderLayout.module.css";
import e from "../styles/ProviderEarnings.module.css";

export default function ProviderEarnings() {
  const { today, bookings, summary, rating, range, days, openedDay, setRange, openDay, closeDay } = useProviderEarnings();
  const [dialog, setDialog] = useState(""); // "", "all" or a view of MonthDialog
  const overview = useRef(null);
  const close = () => setDialog("");

  const showRange = (id) => {
    setRange(id);
    overview.current.focus({ preventScroll: true });
    overview.current.scrollIntoView({ block: "center" });
  };

  return (
    <div className={e.page}>
      <section className={e.hero}>
        <img src={wallet} alt="" width="300" height="300" className={e.wallet} />
        <div className={e.heroCopy}>
          <h1>Day-wise Earnings</h1>
          <p>Track your earnings over time</p>
        </div>
        <img src={worker} alt="" width="720" height="480" className={e.worker} />
        <img src={growthArt} alt="" width="300" height="300" className={e.heroGrowth} />
      </section>

      {!summary.history.some((booking) => booking.date < today) && (
        <p className={`${p.note} ${e.notice}`}>
          This account has no bookings before today. You can add sample earnings in <Link to={SETTINGS_ROUTE}>Settings</Link>.
        </p>
      )}

      <EarningsCards summary={summary} rating={rating} onOpenAll={() => setDialog("all")} onRange={showRange} />

      <div className={e.grid}>
        <EarningsOverview headingRef={overview} range={range} days={days} today={today} onRange={setRange} onOpenDay={openDay} />
        <MonthlySummary month={summary.month} bookings={bookings} today={today} onOpen={setDialog} />
        <EarningsDetails key={`${range.from}/${range.to}`} days={days} onOpenDay={openDay} />
        <section className={e.tipCard}>
          <img src={bulb} alt="" width="300" height="300" />
          <h2>Pro Tip!</h2>
          <p>Keep providing great service to earn more!</p>
          <img src={growthArt} alt="" width="300" height="300" />
        </section>
      </div>

      {openedDay && <DayDialog day={openedDay} onClose={closeDay} />}
      {dialog === "all" && <LifetimeDialog history={summary.history} today={today} onClose={close} />}
      {dialog && dialog !== "all" && <MonthDialog view={dialog} month={summary.month} bookings={inPeriod(bookings, summary.month)} onClose={close} />}
    </div>
  );
}
