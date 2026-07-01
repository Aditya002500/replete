import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useColors } from "@/hooks/useColors";
import { formatDistance } from "@/lib/geocoding";

export type ActivePlace = {
  id: string;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  distanceMeters: number | null;
};

type Props = {
  place: ActivePlace;
  isSaved: boolean;
  showingRoute: boolean;
  onToggleSave: () => void;
  onToggleRoute: () => void;
  onClose: () => void;
};

export function PlaceCard({
  place,
  isSaved,
  showingRoute,
  onToggleSave,
  onToggleRoute,
  onClose,
}: Props) {
  const colors = useColors();
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: colors.card,
          shadowColor: colors.text,
          paddingBottom: Math.max(insets.bottom, 16),
        },
      ]}
      testID="place-card"
    >
      <View style={styles.grabber}>
        <View style={[styles.grabberBar, { backgroundColor: colors.border }]} />
      </View>

      <View style={styles.headerRow}>
        <View style={styles.headerText}>
          <Text style={[styles.name, { color: colors.text }]} numberOfLines={2}>
            {place.name}
          </Text>
          <Text
            style={[styles.address, { color: colors.mutedForeground }]}
            numberOfLines={2}
          >
            {place.address}
          </Text>
          {place.distanceMeters != null && (
            <Text style={[styles.distance, { color: colors.primary }]}>
              {formatDistance(place.distanceMeters)} away
            </Text>
          )}
        </View>
        <Pressable
          onPress={onClose}
          style={({ pressed }) => [
            styles.closeButton,
            { backgroundColor: colors.secondary, opacity: pressed ? 0.6 : 1 },
          ]}
          testID="close-place-card"
        >
          <Feather name="x" size={16} color={colors.secondaryForeground} />
        </Pressable>
      </View>

      <View style={styles.actionsRow}>
        <Pressable
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
            onToggleRoute();
          }}
          style={({ pressed }) => [
            styles.actionButton,
            {
              backgroundColor: showingRoute ? colors.primary : colors.secondary,
              opacity: pressed ? 0.75 : 1,
            },
          ]}
          testID="toggle-directions"
        >
          <Feather
            name="navigation"
            size={16}
            color={showingRoute ? colors.primaryForeground : colors.secondaryForeground}
          />
          <Text
            style={[
              styles.actionLabel,
              {
                color: showingRoute
                  ? colors.primaryForeground
                  : colors.secondaryForeground,
              },
            ]}
          >
            {showingRoute ? "Hide route" : "Directions"}
          </Text>
        </Pressable>

        <Pressable
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
            onToggleSave();
          }}
          style={({ pressed }) => [
            styles.actionButton,
            {
              backgroundColor: isSaved ? colors.accent : colors.secondary,
              opacity: pressed ? 0.75 : 1,
            },
          ]}
          testID="toggle-save"
        >
          <Feather
            name={isSaved ? "bookmark" : "bookmark"}
            size={16}
            color={isSaved ? colors.accentForeground : colors.secondaryForeground}
          />
          <Text
            style={[
              styles.actionLabel,
              {
                color: isSaved ? colors.accentForeground : colors.secondaryForeground,
              },
            ]}
          >
            {isSaved ? "Saved" : "Save"}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    position: "absolute",
    left: 12,
    right: 12,
    bottom: 12,
    borderRadius: 20,
    paddingHorizontal: 18,
    paddingTop: 8,
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.15,
    shadowRadius: 14,
    elevation: 8,
  },
  grabber: {
    alignItems: "center",
    paddingVertical: 6,
  },
  grabberBar: {
    width: 36,
    height: 4,
    borderRadius: 2,
  },
  headerRow: {
    flexDirection: "row",
    gap: 12,
    alignItems: "flex-start",
  },
  headerText: {
    flex: 1,
    gap: 3,
  },
  name: {
    fontSize: 18,
    fontWeight: "700",
  },
  address: {
    fontSize: 13,
  },
  distance: {
    fontSize: 13,
    fontWeight: "600",
    marginTop: 2,
  },
  closeButton: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
  },
  actionsRow: {
    flexDirection: "row",
    gap: 10,
    marginTop: 16,
  },
  actionButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    height: 44,
    borderRadius: 14,
  },
  actionLabel: {
    fontSize: 14,
    fontWeight: "600",
  },
});
