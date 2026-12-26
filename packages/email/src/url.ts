const trimTrailingSlashes = (value: string) => value.replace(/\/+$/, '');

export const getPublicWebBaseUrl = (publicWebUrl: string) => {
  const parsed = new URL(publicWebUrl.trim());

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error('Public web URL must use http or https protocol');
  }

  return trimTrailingSlashes(parsed.toString());
};

export const buildPublicWebUrl = (
  publicWebUrl: string,
  pathname: string,
  params: ReadonlyArray<readonly [string, string | undefined]> = [],
) => {
  const baseUrl = getPublicWebBaseUrl(publicWebUrl);
  const normalizedPath = pathname.startsWith('/') ? pathname : `/${pathname}`;

  const query = params
    .flatMap(([key, value]) =>
      value === undefined || value === ''
        ? []
        : [`${encodeURIComponent(key)}=${encodeURIComponent(value)}`],
    )
    .join('&');

  return query
    ? `${baseUrl}${normalizedPath}?${query}`
    : `${baseUrl}${normalizedPath}`;
};
