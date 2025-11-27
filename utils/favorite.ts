export const FAVORITES_KEY = "myapp:favorites";

export type FavoriteBook = {
  _id?: string;
  title?: string;
  cover_image?: string;
  author?: { name?: string };
  details?: { price?: string };
  [k: string]: any;
};

export function isValidBookImage(url?: string) {
  if (!url) return false;
  const clean = url.trim();
  if (!clean) return false;
  const isGramediaBookImage = clean.includes("/img-book/");
  const isImageFormat = /\.(jpg|jpeg|png|webp)$/i.test(clean);
  return isGramediaBookImage && isImageFormat;
}

export async function fetchBookById(id: string) {
  try {
    const url = `https://bukuacak-9bdcb4ef2605.herokuapp.com/api/v1/book/${id}`;
    const res = await fetch(url);
    if (!res.ok) return null;
    const data = await res.json();
    const book = data?.book || data?.data || data;
    if (!isValidBookImage(book?.cover_image)) return null;
    return book;
  } catch (err) {
    console.error("fetchBookById error:", err);
    return null;
  }
}

export function getFavorites(): FavoriteBook[] {
  try {
    const raw = localStorage.getItem(FAVORITES_KEY);
    if (!raw) return [];
    const list = JSON.parse(raw) as FavoriteBook[];
    return list.filter(b => isValidBookImage(b.cover_image));
  } catch (err) {
    console.error("getFavorites error", err);
    return [];
  }
}

export function saveFavorites(list: FavoriteBook[]) {
  try {
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(list));
    window.dispatchEvent(
      new CustomEvent("favorites-changed", { detail: list })
    );
  } catch (err) {
    console.error("saveFavorites error", err);
  }
}

export function isFavorite(id?: string) {
  if (!id) return false;
  return getFavorites().some(b => b._id === id);
}

export async function toggleFavorite(book: FavoriteBook) {
  const list = getFavorites();
  const existsIndex = list.findIndex(
    b => b._id && book._id && b._id === book._id
  );
  if (existsIndex >= 0) {
    list.splice(existsIndex, 1);
    saveFavorites(list);
    return list;
  }
  if (!book._id) {
    console.warn("Book has no _id, not adding.");
    return list;
  }
  const freshBook = await fetchBookById(book._id);
  if (!freshBook) {
    console.warn("Book invalid or has no valid cover, rejected.");
    return list;
  }
  const minimal = {
    _id: freshBook._id,
    title: freshBook.title,
    cover_image: freshBook.cover_image,
    author: freshBook.author,
    details: freshBook.details,
  };
  list.unshift(minimal);
  saveFavorites(list);
  return list;
}
