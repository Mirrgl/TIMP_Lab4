import { useMemo, useState, useCallback } from "react";
import CheckpointMap from "../CheckpointMap/CheckpointMap";
import styles from "../MapOverlay/MapOverlay.module.css";
import {
  DEFAULT_MAP_ZOOM,
  getInitialMapCenter,
  hasCheckpointMap,
} from "../../utilities/map";

const DRAFT_ID = "__current_checkpoint_draft__";

export default function MapPickerOverlay({
  checkpoints,
  checkpointId,
  checkpointName,
  status,
  initialMap,
  onCancel,
  onSave,
}) {
  const [draftMap, setDraftMap] = useState(initialMap ?? null);

  const center = useMemo(() => {
    return draftMap ?? getInitialMapCenter(checkpoints);
  }, [checkpoints, draftMap]);

  const mapCheckpoints = useMemo(() => {
    const currentId = checkpointId ?? DRAFT_ID;
    const baseCheckpoints = checkpoints.filter(
      (checkpoint) => checkpoint.id !== currentId && hasCheckpointMap(checkpoint),
    );

    if (!draftMap) {
      return baseCheckpoints;
    }

    return [
      ...baseCheckpoints,
      {
        id: currentId,
        name: checkpointName?.trim() || "Текущий КПП",
        status,
        map: draftMap,
      },
    ];
  }, [checkpoints, checkpointId, checkpointName, draftMap, status]);

  const handleMapClick = useCallback((point) => {
    setDraftMap(point);
  }, []);

  const handleSave = () => {
    if (!draftMap) return;

    onSave(draftMap);
  };

  return (
    <div className={styles.backdrop} role="dialog" aria-modal="true">
      <div className={styles.overlay}>
        <div className={styles.header}>
          <div>
            <p className={styles.subtitle}>Выбор точки на карте</p>
            <h2 className={styles.title}>{checkpointName || "Новый КПП"}</h2>
            <p className={styles.description}>
              Нажми на нужное место на карте — метка текущего КПП появится или переместится туда. Остальные КПП с положением на карте остаются видимыми.
            </p>
          </div>

          <button type="button" className={styles.closeButton} onClick={onCancel}>
            Закрыть
          </button>
        </div>

        <div className={styles.legend}>
          <span className={styles.legendItem}><span className={styles.activeDot} />Активный</span>
          <span className={styles.legendItem}><span className={styles.inactiveDot} />Неактивный</span>
        </div>

        <div className={styles.mapBox}>
          <CheckpointMap
            checkpoints={mapCheckpoints}
            center={center}
            zoom={DEFAULT_MAP_ZOOM}
            selectedCheckpointId={checkpointId ?? DRAFT_ID}
            draftCheckpointId={checkpointId ?? DRAFT_ID}
            onMapClick={handleMapClick}
          />
        </div>

        <div className={styles.footer}>
          <p className={styles.hint}>
            {draftMap
              ? `Точка выбрана: ${draftMap[0].toFixed(6)}, ${draftMap[1].toFixed(6)}`
              : "Точка ещё не выбрана"}
          </p>

          <div className={styles.actions}>
            <button type="button" className={styles.secondaryButton} onClick={onCancel}>
              Отмена
            </button>
            <button
              type="button"
              className={styles.primaryButton}
              onClick={handleSave}
              disabled={!draftMap}
            >
              Сохранить точку
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
