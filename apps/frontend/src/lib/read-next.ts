interface Pickable {
  id: string;
  data: { draft: boolean; readNext: string[] };
}

/** Turns an article's `readNext` slugs into entries of its own locale. */
export function resolveReadNext<T extends Pickable>(entry: T, articles: T[]): T[] {
  const [locale] = entry.id.split("/");
  return entry.data.readNext.map((slug) => {
    const id = `${locale}/${slug}`;
    if (id === entry.id) throw new Error(`[read-next] ${entry.id} picks itself`);
    const pick = articles.find((article) => article.id === id);
    if (!pick || pick.data.draft) {
      throw new Error(`[read-next] ${entry.id} picks "${slug}", which is not a published article`);
    }
    return pick;
  });
}
