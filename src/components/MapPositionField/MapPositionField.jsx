import { useState } from "react";
import { api } from "../../utilities/api";
import MapPickerOverlay from "./MapPickerOverlay";
import styles from "./MapPositionField.module.css";

export default function MapPositionField({
  checkpointId,
  checkpointName,
  status,
  map,
  onChangeMap,
}) {
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const [checkpoints, setCheckpoints] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const hasMap = Boolean(map);

  async function openPicker() {
    try {
      setIsLoading(true);
      setLoadError(false);
      const response = await api.get("/checkpoints");
      setCheckpoints(response.data);
      setIsPickerOpen(true);
    } catch (error) {
      setLoadError(true);
    } finally {
      setIsLoading(false);
    }
  }

  function handleClearMap() {
    onChangeMap(null);
  }

  function handleSaveMap(nextMap) {
    onChangeMap(nextMap);
    setIsPickerOpen(false);
  }

  return (
    <div className={styles.wrapper}>
      <div className={styles.header}>
        <div>
          <p className={styles.title}>Положение на карте</p>
          <p className={styles.statusText}>
            {hasMap ? "Положение указано" : "Положение ещё не выбрано"}
          </p>
        </div>

        <span className={`${styles.badge} ${hasMap ? styles.badgeReady : styles.badgeEmpty}`}>
          {hasMap ? "Указано" : "Не указано"}
        </span>
      </div>

      <div className={styles.controls}>
        <button
          type="button"
          className={styles.primaryButton}
          onClick={openPicker}
          disabled={isLoading}
        >
          {isLoading ? "Загрузка карты..." : hasMap ? "Изменить на карте" : "Выбрать на карте"}
        </button>

        <button
          type="button"
          className={styles.secondaryButton}
          onClick={handleClearMap}
          disabled={!hasMap}
        >
          Очистить положение
        </button>
      </div>

      {hasMap && (
        <p className={styles.point}>
          Точка сохранена автоматически: {map[0].toFixed(6)}, {map[1].toFixed(6)}
        </p>
      )}

      {loadError && <p className={styles.errorText}>Не удалось загрузить КПП для карты</p>}

      {isPickerOpen && (
        <MapPickerOverlay
          checkpoints={checkpoints}
          checkpointId={checkpointId}
          checkpointName={checkpointName}
          status={status}
          initialMap={map}
          onCancel={() => setIsPickerOpen(false)}
          onSave={handleSaveMap}
        />
      )}
    </div>
  );
}
