export type SearchParams = Record<string, string | string[] | undefined>;

export function searchParamsToQuery(params: SearchParams) {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (typeof value === 'string') query.set(key, value);
    else value?.forEach((item) => query.append(key, item));
  }
  return query;
}

export function parsePage(value: string | null) {
  const page = Number(value);
  return Number.isInteger(page) && page >= 0 && page <= 1_000_000 ? page : 0;
}
