const normalize = (value) => value.toLowerCase().replace(/\s+/g, ' ').trim();

export const trigrams = (value) => {
  const text = `  ${normalize(value)}  `;
  if (text.trim().length < 3) return new Set([text.trim()]);

  const result = new Set();
  for (let index = 0; index <= text.length - 3; index += 1) {
    result.add(text.slice(index, index + 3));
  }
  return result;
};

export const trigramScore = (source, query) => {
  const normalizedQuery = normalize(query);
  const normalizedSource = normalize(source);
  if (!normalizedQuery) return 1;
  if (normalizedSource.includes(normalizedQuery)) return 100;

  const sourceParts = trigrams(normalizedSource);
  const queryParts = trigrams(normalizedQuery);
  let matches = 0;
  queryParts.forEach((part) => {
    if (sourceParts.has(part)) matches += 1;
  });

  return matches / Math.max(queryParts.size, 1);
};

export const filterByTrigrams = (items, query, getText) => {
  const normalizedQuery = normalize(query);
  if (!normalizedQuery) return items;

  return items
    .map((item) => ({ item, score: trigramScore(getText(item), normalizedQuery) }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .map(({ item }) => item);
};
