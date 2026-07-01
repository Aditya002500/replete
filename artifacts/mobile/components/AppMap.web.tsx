import L from "leaflet";
import React, { forwardRef, useEffect, useImperativeHandle, useRef } from "react";
import { StyleSheet, Text, View } from "react-native";

import { useColors } from "@/hooks/useColors";
import { AppMapProps, AppMapRef, MapRegion } from "@/components/AppMap.types";

function zoomFromDelta(delta: number): number {
  const zoom = Math.log2(360 / delta) - 8;
  return Math.min(19, Math.max(3, Math.round(zoom)));
}

function ensureLeafletCss() {
  if (typeof document === "undefined") return;
  const id = "leaflet-css";
  if (document.getElementById(id)) return;
  const link = document.createElement("link");
  link.id = id;
  link.rel = "stylesheet";
  link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
  document.head.appendChild(link);
}

const AppMap = forwardRef<AppMapRef, AppMapProps>((props, ref) => {
  const colors = useColors();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);
  const userMarkerRef = useRef<L.CircleMarker | null>(null);
  const polylineRef = useRef<L.Polyline | null>(null);

  const {
    initialRegion,
    userLocation,
    marker,
    routeCoordinates,
    strokeColor,
    onLongPress,
    onMapPress,
  } = props;

  useEffect(() => {
    ensureLeafletCss();
    if (!containerRef.current || mapInstanceRef.current) return;

    const map = L.map(containerRef.current, {
      center: [initialRegion.latitude, initialRegion.longitude],
      zoom: zoomFromDelta(initialRegion.latitudeDelta),
      zoomControl: true,
      attributionControl: true,
    });

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(map);

    mapInstanceRef.current = map;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useImperativeHandle(ref, () => ({
    animateToRegion: (region: MapRegion) => {
      mapInstanceRef.current?.setView(
        [region.latitude, region.longitude],
        zoomFromDelta(region.latitudeDelta),
        { animate: true },
      );
    },
  }));

  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || !userLocation) return;

    if (!userMarkerRef.current) {
      userMarkerRef.current = L.circleMarker(
        [userLocation.latitude, userLocation.longitude],
        {
          radius: 8,
          color: "#ffffff",
          weight: 2,
          fillColor: colors.primary,
          fillOpacity: 1,
        },
      ).addTo(map);
    } else {
      userMarkerRef.current.setLatLng([
        userLocation.latitude,
        userLocation.longitude,
      ]);
    }
  }, [userLocation?.latitude, userLocation?.longitude, colors.primary]);

  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    if (markerRef.current) {
      markerRef.current.remove();
      markerRef.current = null;
    }

    if (marker) {
      markerRef.current = L.marker([marker.latitude, marker.longitude])
        .addTo(map)
        .bindPopup(`<b>${marker.title}</b><br/>${marker.description}`)
        .openPopup();
    }
  }, [marker?.latitude, marker?.longitude, marker?.title, marker?.description]);

  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    if (polylineRef.current) {
      polylineRef.current.remove();
      polylineRef.current = null;
    }

    if (routeCoordinates.length === 2) {
      polylineRef.current = L.polyline(
        routeCoordinates.map((c) => [c.latitude, c.longitude]),
        { color: strokeColor, weight: 4, dashArray: "6 8" },
      ).addTo(map);
    }
  }, [routeCoordinates, strokeColor]);

  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    const handleClick = () => onMapPress();
    const handleContextMenu = (event: L.LeafletMouseEvent) => {
      onLongPress({ latitude: event.latlng.lat, longitude: event.latlng.lng });
    };

    map.on("click", handleClick);
    map.on("contextmenu", handleContextMenu);

    return () => {
      map.off("click", handleClick);
      map.off("contextmenu", handleContextMenu);
    };
  }, [onMapPress, onLongPress]);

  return (
    <View style={styles.container}>
      {React.createElement("div", {
        ref: (node: HTMLDivElement | null) => {
          containerRef.current = node;
        },
        style: { width: "100%", height: "100%" },
      })}
      <View style={[styles.badge, { backgroundColor: colors.card }]} pointerEvents="none">
        <Text style={[styles.badgeText, { color: colors.mutedForeground }]}>
          Right-click to drop a pin · full gestures on your phone
        </Text>
      </View>
    </View>
  );
});

AppMap.displayName = "AppMap";

export default AppMap;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  badge: {
    position: "absolute",
    bottom: 8,
    left: 8,
    right: 8,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  badgeText: {
    fontSize: 11,
    textAlign: "center",
  },
});
