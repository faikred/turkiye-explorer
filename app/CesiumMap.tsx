
"use client";

import { useEffect, useRef, useState } from "react";
import * as Cesium from "cesium";
import "cesium/Build/Cesium/Widgets/widgets.css";

export default function CesiumMap() {
  const mapRef = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState("Harita hazırlanıyor...");

  useEffect(() => {
    let viewer: Cesium.Viewer | undefined;
    let cancelled = false;

    async function init() {
      if (!mapRef.current) return;

      const key = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;

      if (!key) {
        setStatus("Google API anahtarı henüz eklenmedi.");
        return;
      }

      try {
        viewer = new Cesium.Viewer(mapRef.current, {
          animation: false,
          timeline: false,
          baseLayerPicker: false,
          geocoder: Cesium.IonGeocodeProviderType.GOOGLE,
          globe: false,
          sceneModePicker: false,
          navigationHelpButton: false,
          homeButton: false,
        });


        const tileset =
          await Cesium.createGooglePhotorealistic3DTileset({
            key,
            onlyUsingWithGoogleGeocoder: true,
          });

        if (cancelled) {
          viewer.destroy();
          return;
        }

        viewer.scene.primitives.add(tileset);

        viewer.camera.setView({
          destination: Cesium.Cartesian3.fromDegrees(
            36.160,
            36.577,
            1800
          ),
          orientation: {
            heading: Cesium.Math.toRadians(0),
            pitch: Cesium.Math.toRadians(-35),
            roll: 0,
          },
        });

        setStatus("İskenderun 3D haritası yüklendi.");
      } catch (error) {
        console.error(error);
        setStatus("Harita yüklenemedi. API anahtarını kontrol et.");
      }
    }

    init();

    return () => {
      cancelled = true;
      if (viewer && !viewer.isDestroyed()) viewer.destroy();
    };
  }, []);

  return (
    <div style={{ width: "100%", height: "100vh", position: "relative" }}>
      <div ref={mapRef} style={{ width: "100%", height: "100%" }} />
      <div
        style={{
          position: "absolute",
          bottom: 15,
          left: 15,
          padding: 12,
          color: "white",
          background: "#222",
          borderRadius: 8,
        }}
      >
        {status}
      </div>
    </div>
  );
}
