export type AnalyticsEvent =
  | { name: 'pdp_view'; productId: string }
  | { name: 'size_select'; productId: string; size: string }
  | { name: 'color_select'; productId: string; colorProductId: string }
  | { name: 'add_to_bag'; productId: string; size: string }
  | { name: 'remove_from_bag'; productId: string; size: string }
  | { name: 'similar_click'; productId: string; similarProductId: string }
  | { name: 'experiment_exposure'; experimentKey: string; variant: string };
