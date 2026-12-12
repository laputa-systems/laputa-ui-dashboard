export type ChangeSummaryChange =
  | { readonly kind: "known"; readonly amount: string; readonly direction: "increase" | "decrease"; readonly interpretation: "good" | "bad" | "neutral" }
  | { readonly kind: "known"; readonly direction: "unchanged"; readonly interpretation: "good" | "bad" | "neutral" }
  | { readonly kind: "unavailable"; readonly message: string };

const directions = { increase: "Increased", decrease: "Decreased", unchanged: "Unchanged" } as const;
const interpretations = { good: "Good", bad: "Bad", neutral: "Neutral" } as const;

export function describeChange(change: ChangeSummaryChange): string {
  if (change.kind === "unavailable") {
    if (!change.message.trim()) throw new Error("ChangeSummary unavailable message must be nonempty");
    return change.message;
  }
  if (change.kind !== "known") throw new Error("Invalid ChangeSummary change kind");
  if (!Object.hasOwn(directions, change.direction) || !Object.hasOwn(interpretations, change.interpretation)) throw new Error("Invalid ChangeSummary direction or interpretation");
  if (change.direction !== "unchanged" && !change.amount.trim()) throw new Error("ChangeSummary change amount must be nonempty");
  return `${directions[change.direction]}${change.direction === "unchanged" ? "" : ` ${change.amount}`} · ${interpretations[change.interpretation]}`;
}
