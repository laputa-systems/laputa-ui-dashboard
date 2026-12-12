import { createMemo, For, Show } from "solid-js";
import type { JSX } from "@solidjs/web";

import { describeChange, type ChangeSummaryChange } from "./change";

export interface ChangeSummaryItem {
  readonly id: string;
  readonly label: string;
  readonly value: string;
  readonly change: ChangeSummaryChange;
}

export interface ChangeSummaryProps {
  readonly label: string;
  readonly period: string;
  readonly items: readonly ChangeSummaryItem[];
  readonly class?: string | undefined;
}

export function ChangeSummary(props: ChangeSummaryProps): JSX.Element {
  const items = createMemo(() => {
    if (!props.label.trim() || !props.period.trim()) throw new Error("ChangeSummary label and period must be nonempty");
    if (props.items.length > 50) throw new RangeError("ChangeSummary supports at most 50 items");
    const ids = new Set<string>();
    for (const item of props.items) {
      if (!item.id.trim() || !item.label.trim() || !item.value.trim()) throw new Error("ChangeSummary IDs, labels and values must be nonempty");
      if (ids.has(item.id)) throw new Error("ChangeSummary item IDs must be unique");
      ids.add(item.id);
      describeChange(item.change);
    }
    return props.items;
  });
  return <section class={["ui-change-summary", props.class].filter(Boolean).join(" ")} aria-label={props.label}><strong>{props.label}</strong><div class="ui-change-summary-period">{props.period}</div><Show when={items().length > 0} fallback={<p>No data.</p>}><dl class="ui-change-summary-list"><For each={items()}>{item => <div class="ui-change-summary-item"><dt>{item.label}</dt><dd><span>{item.value}</span><span class={item.change.kind === "unavailable" ? "ui-change-summary-unavailable" : "ui-change-summary-change"} data-interpretation={item.change.kind === "known" ? item.change.interpretation : undefined}>{describeChange(item.change)}</span></dd></div>}</For></dl></Show></section>;
}
