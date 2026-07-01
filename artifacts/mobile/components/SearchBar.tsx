import { Feather } from "@expo/vector-icons";
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { useColors } from "@/hooks/useColors";
import { SearchResult, searchPlaces } from "@/lib/geocoding";

type Props = {
  onSelect: (result: SearchResult) => void;
  onOpenSaved: () => void;
  near?: { latitude: number; longitude: number };
  topInset: number;
};

export function SearchBar({ onSelect, onOpenSaved, near, topInset }: Props) {
  const colors = useColors();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");
  const [focused, setFocused] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const runSearch = useCallback(
    async (text: string) => {
      if (!text.trim()) {
        setResults([]);
        setStatus("idle");
        return;
      }
      setStatus("loading");
      try {
        const found = await searchPlaces(text, near);
        setResults(found);
        setStatus("idle");
      } catch {
        setStatus("error");
      }
    },
    [near],
  );

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      runSearch(query);
    }, 450);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [query, runSearch]);

  const showPanel = focused && (query.trim().length > 0 || status !== "idle");

  return (
    <View style={[styles.wrapper, { top: topInset }]}>
      <View
        style={[
          styles.bar,
          { backgroundColor: colors.card, shadowColor: colors.text },
        ]}
      >
        <Feather name="search" size={18} color={colors.mutedForeground} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          onFocus={() => setFocused(true)}
          onBlur={() => setTimeout(() => setFocused(false), 120)}
          placeholder="Search places"
          placeholderTextColor={colors.mutedForeground}
          style={[styles.input, { color: colors.text }]}
          returnKeyType="search"
          testID="search-input"
        />
        {query.length > 0 ? (
          <Pressable
            onPress={() => {
              setQuery("");
              setResults([]);
              setStatus("idle");
            }}
            testID="clear-search"
          >
            <Feather name="x" size={18} color={colors.mutedForeground} />
          </Pressable>
        ) : (
          <Pressable onPress={onOpenSaved} testID="open-saved">
            <Feather name="bookmark" size={18} color={colors.primary} />
          </Pressable>
        )}
      </View>

      {showPanel && (
        <View
          style={[
            styles.panel,
            { backgroundColor: colors.card, shadowColor: colors.text },
          ]}
        >
          {status === "loading" && (
            <View style={styles.centerRow}>
              <ActivityIndicator color={colors.primary} />
              <Text style={[styles.muted, { color: colors.mutedForeground }]}>
                Searching…
              </Text>
            </View>
          )}

          {status === "error" && (
            <View style={styles.centerRow}>
              <Feather name="alert-circle" size={16} color={colors.destructive} />
              <Text style={[styles.muted, { color: colors.destructive }]}>
                Couldn't search right now. Try again.
              </Text>
            </View>
          )}

          {status === "idle" && results.length === 0 && query.trim().length > 0 && (
            <View style={styles.centerRow}>
              <Text style={[styles.muted, { color: colors.mutedForeground }]}>
                No places found
              </Text>
            </View>
          )}

          {results.map((item) => (
            <Pressable
              key={item.id}
              onPress={() => {
                setFocused(false);
                setQuery("");
                setResults([]);
                onSelect(item);
              }}
              style={({ pressed }) => [
                styles.resultRow,
                { borderColor: colors.border, opacity: pressed ? 0.6 : 1 },
              ]}
              testID={`search-result-${item.id}`}
            >
              <View
                style={[styles.pinDot, { backgroundColor: colors.secondary }]}
              >
                <Feather name="map-pin" size={14} color={colors.primary} />
              </View>
              <View style={styles.resultText}>
                <Text
                  style={[styles.resultName, { color: colors.text }]}
                  numberOfLines={1}
                >
                  {item.name}
                </Text>
                <Text
                  style={[
                    styles.resultAddress,
                    { color: colors.mutedForeground },
                  ]}
                  numberOfLines={1}
                >
                  {item.address}
                </Text>
              </View>
            </Pressable>
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: "absolute",
    left: 16,
    right: 16,
    zIndex: 10,
  },
  bar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderRadius: 16,
    paddingHorizontal: 14,
    height: 50,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 10,
    elevation: 4,
  },
  input: {
    flex: 1,
    fontSize: 16,
    height: "100%",
  },
  panel: {
    marginTop: 8,
    borderRadius: 16,
    paddingVertical: 6,
    maxHeight: 320,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 10,
    elevation: 4,
    overflow: "hidden",
  },
  centerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 18,
  },
  muted: {
    fontSize: 14,
  },
  resultRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  pinDot: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  resultText: {
    flex: 1,
    gap: 2,
  },
  resultName: {
    fontSize: 15,
    fontWeight: "600",
  },
  resultAddress: {
    fontSize: 13,
  },
});
