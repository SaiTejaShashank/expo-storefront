import type { ProductPreview } from '../domain/models';

type PreviewParams = {
  previewTitle?: string | string[];
  previewPrice?: string | string[];
  previewCurrency?: string | string[];
  previewImage?: string | string[];
  previewAlt?: string | string[];
  id?: string | string[];
};

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export function parsePreviewParams(params: PreviewParams): ProductPreview | undefined {
  const id = first(params.id);
  const title = first(params.previewTitle);
  const price = first(params.previewPrice);
  const currency = first(params.previewCurrency);
  const image = first(params.previewImage);
  const alt = first(params.previewAlt);

  if (!id || !title || !price || !currency || !image) {
    return undefined;
  }

  const amount = Number(price);

  if (!Number.isFinite(amount)) {
    return undefined;
  }

  return {
    id,
    title,
    price: { amount, currency, compareAt: null },
    image: {
      base: image,
      width: 1080,
      height: 1350,
      alt: alt ?? title,
    },
  };
}
