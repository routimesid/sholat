import { useState, useEffect, useRef } from "react";
import { Search, X, MapPin } from "lucide-react";
import {
  searchLocation,
  type LocationSearchResult,
} from "@/hooks/useReverseGeocode";

interface LocationSearchProps {
  onSelect: (result: LocationSearchResult) => void;
}

export function LocationSearch({ onSelect }: LocationSearchProps) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<LocationSearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [showResults, setShowResults] = useState(false);
  const abortRef = useRef<AbortController | null>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click or Escape
  useEffect(() => {
    const onPointerDown = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setShowResults(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setShowResults(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (abortRef.current) abortRef.current.abort();

    const trimmed = query.trim();
    if (trimmed.length < 3) {
      return;
    }

    debounceRef.current = setTimeout(async () => {
      setIsSearching(true);
      setSearchError(null);
      const controller = new AbortController();
      abortRef.current = controller;

      try {
        const data = await searchLocation(trimmed, controller.signal);
        setResults(data);
        setShowResults(true);
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setSearchError("Gagal mencari lokasi. Periksa koneksi internet.");
        setResults([]);
        setShowResults(true);
      } finally {
        setIsSearching(false);
      }
    }, 450);

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [query]);

  const handleQueryChange = (next: string) => {
    setQuery(next);
    if (next.trim().length < 3) {
      setResults([]);
      setSearchError(null);
      setShowResults(false);
    }
  };

  const handleSelect = (result: LocationSearchResult) => {
    onSelect(result);
    setQuery("");
    setResults([]);
    setSearchError(null);
    setShowResults(false);
  };

  const trimmedLen = query.trim().length;

  return (
    <div ref={containerRef} className="relative">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-400 pointer-events-none" />
        <input
          type="text"
          inputMode="search"
          value={query}
          onChange={(e) => handleQueryChange(e.target.value)}
          placeholder="Cari kota atau alamat (Indonesia / dunia)..."
          aria-label="Cari kota atau alamat"
          className="w-full pl-9 pr-10 py-2.5 text-sm bg-elevated border border-surface-200 rounded-xl text-surface-900 placeholder:text-surface-400 focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500"
        />
        {query && (
          <button
            type="button"
            onClick={() => handleQueryChange("")}
            aria-label="Bersihkan pencarian"
            className="absolute right-1.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg flex items-center justify-center hover:bg-surface-100"
          >
            <X className="w-4 h-4 text-surface-500" />
          </button>
        )}
      </div>

      {isSearching && (
        <div className="absolute z-50 w-full mt-1 p-3 bg-elevated border border-surface-200 rounded-xl shadow-lg">
          <p className="text-xs text-surface-500 text-center">Mencari...</p>
        </div>
      )}

      {showResults && searchError && !isSearching && (
        <div className="absolute z-50 w-full mt-1 p-3 bg-elevated border border-red-500/30 rounded-xl shadow-lg">
          <p className="text-xs text-red-600 dark:text-red-400 text-center">
            {searchError}
          </p>
        </div>
      )}

      {showResults && results.length > 0 && !isSearching && (
        <div
          role="listbox"
          className="absolute z-50 w-full mt-1 bg-elevated border border-surface-200 rounded-xl shadow-lg overflow-hidden max-h-72 overflow-y-auto"
        >
          {results.map((result, i) => (
            <button
              key={`${result.lat}-${result.lon}-${i}`}
              type="button"
              role="option"
              onClick={() => handleSelect(result)}
              className="w-full flex items-start gap-2.5 px-3 py-2.5 text-left hover:bg-surface-100 transition-colors border-b border-surface-200 last:border-b-0"
            >
              <MapPin className="w-4 h-4 text-[var(--color-primary-on-surface)] mt-0.5 shrink-0" />
              <div className="min-w-0">
                <p className="text-sm text-surface-900 font-medium truncate">
                  {result.city ?? result.displayName.split(",")[0]}
                </p>
                <p className="text-xs text-surface-500 truncate">
                  {result.displayName}
                </p>
              </div>
            </button>
          ))}
        </div>
      )}

      {showResults &&
        !searchError &&
        results.length === 0 &&
        !isSearching &&
        trimmedLen >= 3 && (
          <div className="absolute z-50 w-full mt-1 p-3 bg-elevated border border-surface-200 rounded-xl shadow-lg">
            <p className="text-xs text-surface-500 text-center">
              Lokasi tidak ditemukan
            </p>
          </div>
        )}
    </div>
  );
}
