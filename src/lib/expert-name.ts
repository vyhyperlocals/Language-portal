/** How to address an expert in a sentence: academics by title and surname ("Dr. Mehra"), others by first name. */
export function shortName(fullName: string): string {
  const title = fullName.match(/^(dr|prof)\.?(?=\s)/i)?.[1];
  const parts = fullName.replace(/^(dr|prof|mr|mrs|ms)\.?\s+/i, "").split(/\s+/);
  return title ? `${title[0].toUpperCase()}${title.slice(1).toLowerCase()}. ${parts[parts.length - 1]}` : parts[0];
}
