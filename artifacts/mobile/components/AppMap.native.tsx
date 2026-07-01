import React, { forwardRef, useImperativeHandle, useRef } from "react";
import NativeMapView, {
  Marker,
  Polyline,
  PROVIDER_DEFAULT,
} from "react-native-maps";

import { AppMapProps, AppMapRef, MapRegion } from "@/components/AppMap.types";

const AppMap = forwardRef<AppMapRef, AppMapProps>((props, ref) => {
  const {
    initialRegion,
    showsUserLocation,
    marker,
    routeCoordinates,
    strokeColor,
    onLongPress,
    onMapPress,
  } = props;

  const mapRef = useRef<NativeMapView>(null);

  useImperativeHandle(ref, () => ({
    animateToRegion: (region: MapRegion, duration = 400) => {
      mapRef.current?.animateToRegion(region, duration);
    },
  }));

  return (
    <NativeMapView
      ref={mapRef}
      style={{ flex: 1 }}
      provider={PROVIDER_DEFAULT}
      initialRegion={initialRegion}
      showsUserLocation={showsUserLocation}
      showsMyLocationButton={false}
      showsCompass={false}
      onLongPress={(event) => onLongPress(event.nativeEvent.coordinate)}
      onPress={onMapPress}
    >
      {marker && (
        <Marker
          coordinate={{ latitude: marker.latitude, longitude: marker.longitude }}
          title={marker.title}
          description={marker.description}
        />
      )}
      {routeCoordinates.length === 2 && (
        <Polyline
          coordinates={routeCoordinates}
          strokeColor={strokeColor}
          strokeWidth={4}
          lineDashPattern={[1]}
        />
      )}
    </NativeMapView>
  );
});

AppMap.displayName = "AppMap";

export default AppMap;
