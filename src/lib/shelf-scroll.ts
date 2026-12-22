/**
 * Where a shelf was scrolled to, kept per history entry: coming back to an entry
 * finds its shelves as they were, while opening 책장 anew starts from the first book.
 *
 * The browser restores the page's own scroll on Back but not a scroller inside it.
 * Browsers without the Navigation API simply skip the restoring.
 */
// Only the parts used here; TypeScript's DOM types don't include this API yet.
interface HistoryEntry {
  key: string;
  index: number;
  url: string | null;
}

interface NavigationApi {
  currentEntry: HistoryEntry | null;
  entries(): HistoryEntry[];
}

function getNavigation(): NavigationApi | undefined {
  return (window as Window & { navigation?: NavigationApi }).navigation;
}

function storageKey(shelfId: string): string | null {
  const entryKey = getNavigation()?.currentEntry?.key;
  return entryKey ? `shelf-scroll:${entryKey}:${shelfId}` : null;
}

export function saveShelfScroll(shelfId: string, scrollLeft: number): void {
  const key = storageKey(shelfId);
  if (!key) return;
  try {
    sessionStorage.setItem(key, String(scrollLeft));
  } catch {
    // Storage can be blocked or full; the shelf then just starts from the first book.
  }
}

export function readShelfScroll(shelfId: string): number | null {
  const key = storageKey(shelfId);
  if (!key) return null;
  try {
    const saved = sessionStorage.getItem(key);
    return saved === null ? null : Number(saved);
  } catch {
    return null;
  }
}

/** Whether Back leads to `pathname` on this site. */
export function isPreviousPage(pathname: string): boolean {
  const navigation = getNavigation();
  const index = navigation?.currentEntry?.index;
  if (!navigation || !index) return false;
  const url = navigation.entries()[index - 1]?.url;
  return url ? new URL(url).pathname === pathname : false;
}
