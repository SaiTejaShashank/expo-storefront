export function productKeyExtractor(item: { id: string }): string {
  return item.id;
}

export function productItemType(): string {
  return 'product';
}
