/**
 * The url of an entity in the api of its resource: each part of its id is a path segment, one for a single id, one per part
 * of a composite one, encoded so a character a url reserves, like / or ?, stays in the part.
 */
export const entityUrl = (resourceUrl: string, ...idParts: (string | number)[]): string =>
  [resourceUrl, ...idParts.map(part => encodeURIComponent(part))].join('/');
