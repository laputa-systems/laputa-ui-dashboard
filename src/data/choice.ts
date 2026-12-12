export interface BreakdownDimensionOption {
  readonly id: string;
  readonly label: string;
}

export interface BreakdownDimension {
  readonly label: string;
  readonly value: string;
  readonly options: readonly BreakdownDimensionOption[];
  readonly onChange?: ((value: string) => void) | undefined;
}

export function validateDataChoice(choice: BreakdownDimension, name: string): void {
  if (!choice.label.trim()) throw new Error(`${name} labels must be nonempty`);
  if (choice.options.length < 1 || choice.options.length > 100) throw new RangeError(`${name} requires 1 to 100 options`);
  const ids = new Set<string>();
  for (const option of choice.options) {
    if (!option.id.trim() || !option.label.trim()) throw new Error(`${name} option IDs and labels must be nonempty`);
    if (ids.has(option.id)) throw new Error(`${name} option IDs must be unique`);
    ids.add(option.id);
  }
  if (!ids.has(choice.value)) throw new Error(`${name} value must identify an option`);
}
