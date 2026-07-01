import * as Location from "expo-location";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  Platform,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import AppMap from "@/components/AppMap";
import { AppMapRef } from "@/components/AppMap.types";
import { PlaceCard, ActivePlace } from "@/components/PlaceCard";
import { RoundButton } from "@/components/RoundButton";
import { SavedPlacesSheet } from "@/components/SavedPlacesSheet";
import { SearchBar } from "@/components/SearchBar";
import { useSavedPlaces } from "@/context/SavedPlacesContext";
import { useColors } from "@/hooks/useColors";
import { distanceInMeters, reverseGeocode, SearchResult } from "@/lib/geocoding";

const FALLBACK_REGION = {
  latitude: 37.7749,
  longitude: -122.4194,
  latitudeDelta: 0.05,
  longitudeDelta: 0.05,
};

export default function MapScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const mapRef = useRef<AppMapRef>(null);
  const { savePlace, removePlace, isSaved } = useSavedPlaces();

  const [permission, requestPermission] = Location.useForegroundPermissions();
  const [userLocation, setUserLocation] = useState<
    { latitude: number; longitude: number } | null
  >(null);
  const [locationError, setLocationError] = useState(false);
  const [activePlace, setActivePlace] = useState<ActivePlace | null>(null);
  const [showRoute, setShowRoute] = useState(false);
  const [savedSheetVisible, setSavedSheetVisible] = useState(false);
  const [reverseLoading, setReverseLoading] = useState(false);

  useEffect(() => {
    let mounted = true;

    async function loadLocation() {
      try {
        if (!permission || !permission.granted) {
          const result = await requestPermission();
          if (!result.granted) {
            if (mounted) setLocationError(true);
            return;
          }
        }
        const position = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });
        if (mounted) {
          setUserLocation({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          });
        }
      } catch {
        if (mounted) setLocationError(true);
      }
    }

    loadLocation();
    return () => {
      mounted = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const region = userLocation
    ? {
        latitude: userLocation.latitude,
        longitude: userLocation.longitude,
        latitudeDelta: 0.03,
        longitudeDelta: 0.03,
      }
    : FALLBACK_REGION;

  const focusPlace = useCallback(
    (result: SearchResult) => {
      const distance = userLocation
        ? distanceInMeters(userLocation, result)
        : null;

      setActivePlace({
        id: result.id,
        name: result.name,
        address: result.address,
        latitude: result.latitude,
        longitude: result.longitude,
        distanceMeters: distance,
      });
      setShowRoute(false);

      mapRef.current?.animateToRegion(
        {
          latitude: result.latitude,
          longitude: result.longitude,
          latitudeDelta: 0.02,
          longitudeDelta: 0.02,
        },
        400,
      );
    },
    [userLocation],
  );

  const handleRecenter = useCallback(() => {
    if (!userLocation) return;
    mapRef.current?.animateToRegion(
      {
        latitude: userLocation.latitude,
        longitude: userLocation.longitude,
        latitudeDelta: 0.02,
        longitudeDelta: 0.02,
      },
      400,
    );
  }, [userLocation]);

  const handleLongPress = useCallback(
    async (coordinate: { latitude: number; longitude: number }) => {
      const { latitude, longitude } = coordinate;
      setReverseLoading(true);
      try {
        const result = await reverseGeocode(latitude, longitude);
        focusPlace(result);
      } catch {
        focusPlace({
          id: `${latitude},${longitude}`,
          name: "Dropped pin",
          address: `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`,
          latitude,
          longitude,
        });
      } finally {
        setReverseLoading(false);
      }
    },
    [focusPlace],
  );

  const handleToggleSave = useCallback(() => {
    if (!activePlace) return;
    if (isSaved(activePlace.id)) {
      removePlace(activePlace.id);
    } else {
      savePlace({
        id: activePlace.id,
        name: activePlace.name,
        address: activePlace.address,
        latitude: activePlace.latitude,
        longitude: activePlace.longitude,
      });
    }
  }, [activePlace, isSaved, savePlace, removePlace]);

  const routeCoordinates = useMemo(() => {
    if (!showRoute || !activePlace || !userLocation) return [];
    return [
      { latitude: userLocation.latitude, longitude: userLocation.longitude },
      { latitude: activePlace.latitude, longitude: activePlace.longitude },
    ];
  }, [showRoute, activePlace, userLocation]);

  const searchAnchor = userLocation ?? undefined;

  return (
    <View style={styles.container}>
      <AppMap
        ref={mapRef}
        initialRegion={region}
        userLocation={userLocation}
        showsUserLocation={!!userLocation}
        marker={
          activePlace
            ? {
                latitude: activePlace.latitude,
                longitude: activePlace.longitude,
                title: activePlace.name,
                description: activePlace.address,
              }
            : null
        }
        routeCoordinates={routeCoordinates}
        strokeColor={colors.primary}
        onLongPress={handleLongPress}
        onMapPress={() => {
          if (!reverseLoading) {
            setActivePlace(null);
            setShowRoute(false);
          }
        }}
      />

      <SearchBar
        onSelect={focusPlace}
        onOpenSaved={() => setSavedSheetVisible(true)}
        near={searchAnchor}
        topInset={insets.top + (Platform.OS === "web" ? 67 : 12)}
      />

      {locationError && (
        <View
          style={[
            styles.banner,
            { backgroundColor: colors.card, top: insets.top + 76 },
          ]}
        >
          <Text style={[styles.bannerText, { color: colors.mutedForeground }]}>
            Location access is off — enable it to see where you are
          </Text>
        </View>
      )}

      {reverseLoading && (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator color={colors.primary} />
        </View>
      )}

      <View
        style={[
          styles.controls,
          {
            bottom: activePlace
              ? 200 + Math.max(insets.bottom, 16)
              : Math.max(insets.bottom, 16) + 16,
          },
        ]}
      >
        <RoundButton
          icon="crosshair"
          onPress={handleRecenter}
          variant="primary"
          testID="recenter-button"
        />
      </View>

      {activePlace && (
        <PlaceCard
          place={activePlace}
          isSaved={isSaved(activePlace.id)}
          showingRoute={showRoute}
          onToggleSave={handleToggleSave}
          onToggleRoute={() => setShowRoute((prev) => !prev)}
          onClose={() => {
            setActivePlace(null);
            setShowRoute(false);
          }}
        />
      )}

      <SavedPlacesSheet
        visible={savedSheetVisible}
        onClose={() => setSavedSheetVisible(false)}
        onSelect={(place) => {
          const distance = userLocation
            ? distanceInMeters(userLocation, place)
            : null;
          setActivePlace({
            id: place.id,
            name: place.name,
            address: place.address,
            latitude: place.latitude,
            longitude: place.longitude,
            distanceMeters: distance,
          });
          setShowRoute(false);
          mapRef.current?.animateToRegion(
            {
              latitude: place.latitude,
              longitude: place.longitude,
              latitudeDelta: 0.02,
              longitudeDelta: 0.02,
            },
            400,
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  map: {
    flex: 1,
  },
  controls: {
    position: "absolute",
    right: 16,
    gap: 12,
  },
  banner: {
    position: "absolute",
    left: 16,
    right: 16,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  bannerText: {
    fontSize: 13,
    textAlign: "center",
  },
  loadingOverlay: {
    position: "absolute",
    top: "45%",
    left: 0,
    right: 0,
    alignItems: "center",
  },
});
