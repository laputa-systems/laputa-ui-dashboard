import "@laputa-systems/ui-dashboard/styles.css";
import "@laputa-systems/ui-dashboard/styles/data.css";
import { createSignal } from "solid-js";
import { render } from "@solidjs/web";
import { CompactBreakdown, type CompactBreakdownPart, type CompactBreakdownTotal } from "@laputa-systems/ui-dashboard/data";

type Snapshot = { total: CompactBreakdownTotal; parts: readonly CompactBreakdownPart[] };
const initial: Snapshot = { total: { kind: "known", value: 100 }, parts: [{ id: "alpha", label: "Alpha", value: 60 }, { id: "beta", label: "Beta", value: 30 }, { id: "unknown", label: "Unknown", value: null }] };
function Fixture() {
  const [snapshot, setSnapshot] = createSignal(initial);
  const [period, setPeriod] = createSignal("week");
  const [requests, setRequests] = createSignal(0);
  return <><button type="button" onClick={() => setSnapshot({ total: { kind: "known", value: 100 }, parts: [{ id: "beta", label: "Beta", value: 70 }, { id: "alpha", label: "Alpha", value: 20 }, { id: "unknown", label: "Unknown", value: null }] })}>Refresh parts</button><button type="button" onClick={() => setSnapshot({ total: { kind: "known", value: 0 }, parts: [{ id: "alpha", label: "Alpha", value: 0 }] })}>Show zero</button><button type="button" onClick={() => setSnapshot({ total: { kind: "unknown", message: "Total unavailable" }, parts: [{ id: "alpha", label: "Alpha", value: 20 }, { id: "unknown", label: "Unknown", value: null }] })}>Show unknown</button><output data-testid="period-requests">{requests()}</output><div data-testid="container" style={{ width: "100%", "max-width": "100%" }}><CompactBreakdown label="Build volume" period={{ label: "Period", value: period(), options: [{ id: "week", label: "Week" }, { id: "month", label: "Month" }], onChange: value => { setRequests(count => count + 1); setPeriod(value); } }} total={snapshot().total} parts={snapshot().parts} formatValue={value => `${value} builds`} formatShare={fraction => `${Math.round(fraction * 100)}%`} change={{ kind: "known", direction: "decrease", amount: "5%", interpretation: "good" }} /></div></>;
}
render(() => <Fixture />, document.getElementById("root")!);
