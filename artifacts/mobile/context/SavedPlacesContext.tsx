import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

export type SavedPlace = {
  id: string;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  savedAt: number;
};

type SavedPlacesContextValue = {
  places: SavedPlace[];
  isLoaded: boolean;
  isSaved: (id: string) => boolean;
  savePlace: (place: Omit<SavedPlace, "savedAt">) => Promise<void>;
  removePlace: (id: string) => Promise<void>;
};

const STORAGE_KEY = "maps.savedPlaces.v1";

const SavedPlacesContext = createContext<SavedPlacesContextValue | null>(null);

export function SavedPlacesProvider({ children }: { children: React.ReactNode }) {
  const [places, setPlaces] = useState<SavedPlace[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (mounted && raw) {
          const parsed = JSON.parse(raw) as SavedPlace[];
          setPlaces(parsed);
        }
      } catch {
        // Ignore corrupted storage — start fresh.
      } finally {
        if (mounted) setIsLoaded(true);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const persist = useCallback(async (next: SavedPlace[]) => {
    setPlaces(next);
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Best-effort persistence.
    }
  }, []);

  const savePlace = useCallback(
    async (place: Omit<SavedPlace, "savedAt">) => {
      const next = [
        { ...place, savedAt: Date.now() },
        ...places.filter((p) => p.id !== place.id),
      ];
      await persist(next);
    },
    [places, persist],
  );

  const removePlace = useCallback(
    async (id: string) => {
      const next = places.filter((p) => p.id !== id);
      await persist(next);
    },
    [places, persist],
  );

  const isSaved = useCallback(
    (id: string) => places.some((p) => p.id === id),
    [places],
  );

  const value = useMemo(
    () => ({ places, isLoaded, isSaved, savePlace, removePlace }),
    [places, isLoaded, isSaved, savePlace, removePlace],
  );

  return (
    <SavedPlacesContext.Provider value={value}>
      {children}
    </SavedPlacesContext.Provider>
  );
}

export function useSavedPlaces() {
  const ctx = useContext(SavedPlacesContext);
  if (!ctx) {
    throw new Error("useSavedPlaces must be used within a SavedPlacesProvider");
  }
  return ctx;
}
