import { createEffect, createMemo, createSignal, For, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { validateDataChoice, type BreakdownDimension } from "./choice";
import { describeChange, type ChangeSummaryChange } from "./change";

export type CompactBreakdownPeriod = BreakdownDimension;

export type CompactBreakdownTotal =
  | { readonly kind: "known"; readonly value: number }
  | { readonly kind: "unknown"; readonly message: string };

export interface CompactBreakdownPart {
  readonly id: string;
  readonly label: string;
  readonly value: number | null;
}

export interface CompactBreakdownProps {
  readonly label: string;
  readonly period: CompactBreakdownPeriod;
  readonly total: CompactBreakdownTotal;
  readonly parts: readonly CompactBreakdownPart[];
  readonly formatValue: (value: number) => string;
  readonly formatShare: (fraction: number) => string;
  readonly change?: ChangeSummaryChange | undefined;
  readonly class?: string | undefined;
}

export function CompactBreakdown(props: CompactBreakdownProps): JSX.Element {
  let region: HTMLElement | undefined;
  const [interactive, setInteractive] = createSignal(false);
  const [focused, setFocused] = createSignal<string | undefined>();
  createEffect(() => true, () => { setInteractive(true); });
  const model = createMemo(() => {
    if (!props.label.trim()) throw new Error("CompactBreakdown label must be nonempty");
    validateDataChoice(props.period, "CompactBreakdown period");
    if (props.parts.length > 50) throw new RangeError("CompactBreakdown supports at most 50 parts");
    if (props.total.kind === "known") {
      if (!Number.isFinite(props.total.value) || props.total.value < 0) throw new RangeError("CompactBreakdown total must be finite and nonnegative");
    } else if (props.total.kind === "unknown") {
      if (!props.total.message.trim()) throw new Error("CompactBreakdown unknown total message must be nonempty");
    } else throw new Error("Invalid CompactBreakdown total kind");
    if (props.change !== undefined) describeChange(props.change);
    const ids = new Set<string>();
    let sum = 0;
    for (const part of props.parts) {
      if (!part.id.trim() || !part.label.trim()) throw new Error("CompactBreakdown part IDs and labels must be nonempty");
      if (ids.has(part.id)) throw new Error("CompactBreakdown part IDs must be unique");
      ids.add(part.id);
      if (part.value !== null && (!Number.isFinite(part.value) || part.value < 0)) throw new RangeError("CompactBreakdown part values must be finite and nonnegative or null");
      if (part.value !== null) sum += part.value;
      if (!Number.isFinite(sum)) throw new RangeError("CompactBreakdown part total must be finite");
    }
    if (props.total.kind === "known" && ((props.total.value === 0 && sum > 0) || (props.total.value > 0 && sum / props.total.value > 1 + Number.EPSILON * props.parts.length))) throw new RangeError("CompactBreakdown parts exceed the total");
    const parts = [...props.parts].sort((a, b) => a.value === null ? (b.value === null ? 0 : 1) : b.value === null ? -1 : b.value - a.value);
    return { parts, ids, sum };
  });
  createEffect(() => { const id = focused(); return id !== undefined && !model().ids.has(id); }, removed => {
    if (!removed) return;
    setFocused(undefined);
    if (document.activeElement === document.body) region?.focus();
  });
  const valueText = (value: number) => {
    const text = props.formatValue(value);
    if (!text.trim()) throw new Error("CompactBreakdown formatted values must be nonempty");
    return text;
  };
  const shareText = (part: CompactBreakdownPart) => {
    if (part.value === null || props.total.kind === "unknown") return "Share unavailable";
    if (props.total.value === 0) return "Not defined for zero total";
    const text = props.formatShare(part.value / props.total.value);
    if (!text.trim()) throw new Error("CompactBreakdown formatted shares must be nonempty");
    return text;
  };
  const interpretation = (change: ChangeSummaryChange) => change.kind === "known" ? change.interpretation : undefined;
  const segmentWidth = (part: CompactBreakdownPart) => {
    const total = props.total;
    return part.value === null || total.kind !== "known" || total.value === 0 ? 0 : part.value / total.value * 100;
  };
  return <section class={["ui-compact-breakdown", props.class].filter(Boolean).join(" ")} aria-label={props.label} tabindex="-1" ref={element => { region = element; }}>
    <strong>{props.label}</strong>
    <label class="ui-compact-breakdown-period">{props.period.label}<select value={props.period.value} disabled={!interactive() || !props.period.onChange} onChange={event => { props.period.onChange?.(event.currentTarget.value); event.currentTarget.value = props.period.value; }}><For each={props.period.options} keyed={option => option.id}>{option => <option value={option().id} defaultSelected={props.period.value === option().id}>{option().label}</option>}</For></select></label>
    <div class="ui-compact-breakdown-total">{props.total.kind === "known" ? valueText(props.total.value) : props.total.message}</div>
    <Show when={props.change}>{change => <div class="ui-change-summary-change" data-interpretation={interpretation(change())}>{describeChange(change())}</div>}</Show>
    <Show when={props.total.kind === "known" && props.total.value > 0}><div class="ui-compact-breakdown-bar" aria-hidden="true"><For each={model().parts.filter(part => part.value !== null && part.value > 0)} keyed={part => part.id}>{part => <span class="ui-compact-breakdown-segment" data-part-id={part().id} data-active={focused() === part().id ? "" : undefined} style={`width:${segmentWidth(part())}%`} />}</For></div></Show>
    <Show when={props.total.kind === "known" && props.total.value > model().sum}><div>Not accounted for by known parts: {props.total.kind === "known" ? valueText(Math.max(0, props.total.value - model().sum)) : ""}</div></Show>
    <Show when={model().parts.length > 0} fallback={<p>No parts.</p>}><ul class="ui-compact-breakdown-list"><For each={model().parts} keyed={part => part.id}>{part => <li tabindex="0" data-part-id={part().id} onFocus={() => setFocused(part().id)} onBlur={() => setFocused(undefined)}><span>{part().label}</span><span>{part().value === null ? "Unavailable" : valueText(part().value!)}</span><span>{shareText(part())}</span></li>}</For></ul></Show>
  </section>;
}
