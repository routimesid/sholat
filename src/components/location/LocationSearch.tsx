import { useState, useEffect, useRef } from "react";
import { Search, X, MapPin } from "lucide-react";
import { searchLocation } from "@/hooks/useReverseGeocode";

interface LocationSearchProps {
  onSelect: (lat: number, lng: number, name: string) => void;
}

interface SearchResult {
  lat: number;
  lon: number;
  displayName: string;
  city?: string;
  province?: string;
}

export function LocationSearch({ onSelect }: LocationSearchProps) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const abortRef = useRef<AbortController | null>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (abortRef.current) abortRef.current.abort();

    if (query.trim().length < 3) {
      setResults([]);
      setShowResults(false);
      return;
    }

    debounceRef.current = setTimeout(async () => {
      setIsSearching(true);
      const controller = new AbortController();
      abortRef.current = controller;

      try {
        const data = await searchLocation(query, controller.signal);
        setResults(data);
        setShowResults(true);
      } catch {
        // Aborted or network error
      } finally {
        setIsSearching(false);
      }
    }, 500);

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [query]);

  const handleSelect = (result: SearchResult) => {
    onSelect(result.lat, result.lon, result.displayName);
    setQuery("");
    setResults([]);
    setShowResults(false);
  };

  return (
    <div className="relative">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-400" />
        <input
          type="text"
          inputMode="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Cari kota atau alamat..."
          aria-label="Cari kota atau alamat"
          className="w-full pl-9 pr-9 py-2.5 text-sm bg-elevated border border-surface-200 rounded-xl text-surface-900 placeholder:text-surface-400 focus:outline-none focus:ring-2 focus:ring-primary-300"
        />
        {query && (
          <button
            onClick={() => {
              setQuery("");
              setResults([]);
              setShowResults(false);
            }}
            aria-label="Bersihkan pencarian"
            className="absolute right-3 top-1/2 -translate-y-1/2"
          >
            <X className="w-4 h-4 text-surface-400" />
          </button>
        )}
      </div>

      {isSearching && (
        <div className="absolute z-50 w-full mt-1 p-3 bg-elevated border border-surface-200 rounded-xl shadow-lg">
          <p className="text-xs text-surface-500 text-center">Mencari...</p>
        </div>
      )}

      {showResults && results.length > 0 && !isSearching && (
        <div className="absolute z-50 w-full mt-1 bg-elevated border border-surface-200 rounded-xl shadow-lg overflow-hidden max-h-72 overflow-y-auto">
          {results.map((result, i) => (
            <button
              key={`${result.lat}-${result.lon}-${i}`}
              onClick={() => handleSelect(result)}
              className="w-full flex items-start gap-2 px-3 py-2.5 text-left hover:bg-surface-100 transition-colors border-b border-surface-200 last:border-b-0"
            >
              <MapPin className="w-4 h-4 text-primary-600 mt-0.5 flex-shrink-0" />
              <div className="min-w-0">
                <p className="text-sm text-surface-800 font-medium truncate">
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

      {showResults && results.length === 0 && !isSearching && query.length >= 3 && (
        <div className="absolute z-50 w-full mt-1 p-3 bg-elevated border border-surface-200 rounded-xl shadow-lg">
          <p className="text-xs text-surface-500 text-center">
            Lokasi tidak ditemukan
          </p>
        </div>
      )}
    </div>
  );
}
