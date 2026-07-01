export type LatLng = {
  latitude: number;
  longitude: number;
};

export type MapRegion = LatLng & {
  latitudeDelta: number;
  longitudeDelta: number;
};

export type AppMapMarker = LatLng & {
  title: string;
  description: string;
};

export type AppMapRef = {
  animateToRegion: (region: MapRegion, duration?: number) => void;
};

export type AppMapProps = {
  initialRegion: MapRegion;
  userLocation: LatLng | null;
  showsUserLocation: boolean;
  marker: AppMapMarker | null;
  routeCoordinates: LatLng[];
  strokeColor: string;
  onLongPress: (coordinate: LatLng) => void;
  onMapPress: () => void;
};
