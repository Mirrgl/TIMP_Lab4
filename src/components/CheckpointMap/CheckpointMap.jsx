import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import CheckpointMapMarker from "./CheckpointMapMarker";
import styles from "./CheckpointMap.module.css";
import { loadMapGL } from "../../utilities/loadMapGL";
import { DEFAULT_MAP_ZOOM, hasCheckpointMap } from "../../utilities/map";

function getMapKey() {
  return import.meta.env.VITE_2GIS_API_KEY || "";
}

export default function CheckpointMap({
  checkpoints,
  center,
  zoom = DEFAULT_MAP_ZOOM,
  selectedCheckpointId,
  draftCheckpointId,
  onMarkerClick,
  onMapClick,
}) {
  const [mapContainer, setMapContainer] = useState(null);
  const [mapgl, setMapgl] = useState(null);
  const [map, setMap] = useState(null);
  const [loadError, setLoadError] = useState("");
  const [markerContainers, setMarkerContainers] = useState([]);

  const mapKey = getMapKey();
  const visibleCheckpoints = useMemo(
    () => checkpoints.filter(hasCheckpointMap),
    [checkpoints],
  );
  const centerKey = center?.join(",") ?? "";

  useEffect(() => {
    let cancelled = false;

    loadMapGL()
      .then((loadedMapgl) => {
        if (!cancelled) {
          setMapgl(loadedMapgl);
        }
      })
      .catch((error) => {
        if (!cancelled) {
          setLoadError(error.message || "Не удалось загрузить карту 2ГИС");
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!mapContainer || !mapgl || !mapKey || !center) return;

    const createdMap = new mapgl.Map(mapContainer, {
      key: mapKey,
      center,
      zoom,
      enableTrackResize: true,
      zoomControl: "centerRight",
    });

    setMap(createdMap);

    return () => {
      createdMap.destroy();
      setMap(null);
    };
  }, [mapContainer, mapgl, mapKey, centerKey, zoom]);

  useEffect(() => {
    if (!map || !onMapClick) return;

    const handleClick = (event) => {
      if (event?.lngLat) {
        onMapClick(event.lngLat);
      }
    };

    map.on("click", handleClick);

    return () => {
      map.off("click", handleClick);
    };
  }, [map, onMapClick]);

  useEffect(() => {
    if (!map || !mapgl) return;

    const createdMarkers = [];
    const createdContainers = [];

    visibleCheckpoints.forEach((checkpoint) => {
      const container = document.createElement("div");
      const isSelected = checkpoint.id === selectedCheckpointId;

      const marker = new mapgl.HtmlMarker(map, {
        coordinates: checkpoint.map,
        html: container,
        zIndex: isSelected ? 10 : 1,
      });

      createdMarkers.push(marker);
      createdContainers.push({ checkpointId: checkpoint.id, container });
    });

    setMarkerContainers(createdContainers);

    return () => {
      createdMarkers.forEach((marker) => marker.destroy());
      setMarkerContainers([]);
    };
  }, [map, mapgl, visibleCheckpoints, selectedCheckpointId]);

  return (
    <div className={styles.mapWrapper}>
      {!mapKey && (
        <div className={styles.message}>
          Добавь ключ 2ГИС в <code>VITE_2GIS_API_KEY</code>, чтобы карта заработала.
        </div>
      )}

      {loadError && <div className={styles.message}>{loadError}</div>}

      <div ref={setMapContainer} className={styles.map} />

      {markerContainers.map(({ checkpointId, container }) => {
        const checkpoint = visibleCheckpoints.find((item) => item.id === checkpointId);
        if (!checkpoint) return null;

        return createPortal(
          <CheckpointMapMarker
            checkpoint={checkpoint}
            selected={checkpoint.id === selectedCheckpointId}
            draft={checkpoint.id === draftCheckpointId}
            onClick={onMarkerClick}
          />,
          container,
        );
      })}
    </div>
  );
}
