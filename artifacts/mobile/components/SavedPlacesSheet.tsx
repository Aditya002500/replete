import { Feather } from "@expo/vector-icons";
import React from "react";
import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
  FlatList,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useColors } from "@/hooks/useColors";
import { SavedPlace, useSavedPlaces } from "@/context/SavedPlacesContext";

type Props = {
  visible: boolean;
  onClose: () => void;
  onSelect: (place: SavedPlace) => void;
};

export function SavedPlacesSheet({ visible, onClose, onSelect }: Props) {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { places, removePlace, isLoaded } = useSavedPlaces();

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <Pressable style={styles.backdrop} onPress={onClose} />
      <View
        style={[
          styles.sheet,
          {
            backgroundColor: colors.card,
            paddingBottom: Math.max(insets.bottom, 20),
          },
        ]}
      >
        <View style={styles.grabber}>
          <View style={[styles.grabberBar, { backgroundColor: colors.border }]} />
        </View>

        <View style={styles.headerRow}>
          <Text style={[styles.title, { color: colors.text }]}>
            Saved places
          </Text>
          <Pressable
            onPress={onClose}
            style={({ pressed }) => [
              styles.closeButton,
              { backgroundColor: colors.secondary, opacity: pressed ? 0.6 : 1 },
            ]}
            testID="close-saved-sheet"
          >
            <Feather name="x" size={16} color={colors.secondaryForeground} />
          </Pressable>
        </View>

        {isLoaded && places.length === 0 ? (
          <View style={styles.emptyState}>
            <Feather name="bookmark" size={28} color={colors.mutedForeground} />
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
              Places you save will show up here
            </Text>
          </View>
        ) : (
          <FlatList
            data={places}
            keyExtractor={(item) => item.id}
            scrollEnabled={places.length > 0}
            contentContainerStyle={styles.listContent}
            renderItem={({ item }) => (
              <View
                style={[styles.row, { borderColor: colors.border }]}
                testID={`saved-place-${item.id}`}
              >
                <Pressable
                  style={styles.rowMain}
                  onPress={() => {
                    onSelect(item);
                    onClose();
                  }}
                >
                  <View
                    style={[styles.pinDot, { backgroundColor: colors.secondary }]}
                  >
                    <Feather name="map-pin" size={14} color={colors.primary} />
                  </View>
                  <View style={styles.rowText}>
                    <Text
                      style={[styles.rowName, { color: colors.text }]}
                      numberOfLines={1}
                    >
                      {item.name}
                    </Text>
                    <Text
                      style={[styles.rowAddress, { color: colors.mutedForeground }]}
                      numberOfLines={1}
                    >
                      {item.address}
                    </Text>
                  </View>
                </Pressable>
                <Pressable
                  onPress={() => removePlace(item.id)}
                  style={({ pressed }) => [
                    styles.deleteButton,
                    { opacity: pressed ? 0.5 : 1 },
                  ]}
                  testID={`remove-saved-${item.id}`}
                >
                  <Feather name="trash-2" size={16} color={colors.destructive} />
                </Pressable>
              </View>
            )}
          />
        )}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
  },
  sheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    maxHeight: "70%",
    minHeight: 220,
  },
  grabber: {
    alignItems: "center",
    paddingVertical: 8,
  },
  grabberBar: {
    width: 36,
    height: 4,
    borderRadius: 2,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  title: {
    fontSize: 18,
    fontWeight: "700",
  },
  closeButton: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingVertical: 40,
  },
  emptyText: {
    fontSize: 14,
    textAlign: "center",
  },
  listContent: {
    paddingBottom: 12,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderBottomWidth: 1,
    paddingVertical: 10,
  },
  rowMain: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  pinDot: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  rowText: {
    flex: 1,
    gap: 2,
  },
  rowName: {
    fontSize: 15,
    fontWeight: "600",
  },
  rowAddress: {
    fontSize: 13,
  },
  deleteButton: {
    padding: 8,
  },
});
