import CheckpointMap from "../CheckpointMap/CheckpointMap";
import styles from "./MapOverlay.module.css";
import { DEFAULT_MAP_ZOOM, hasCheckpointMap } from "../../utilities/map";

export default function MapOverlay({ checkpoint, checkpoints, onClose }) {
  if (!checkpoint || !hasCheckpointMap(checkpoint)) return null;

  const center = checkpoint.map;
  const visibleCount = checkpoints.filter(hasCheckpointMap).length;

  return (
    <div className={styles.backdrop} role="dialog" aria-modal="true">
      <div className={styles.overlay}>
        <div className={styles.header}>
          <div>
            <p className={styles.subtitle}>Карта КПП</p>
            <h2 className={styles.title}>{checkpoint.name}</h2>
            <p className={styles.description}>
              Карта открыта по выбранному КПП. На карте также видны остальные КПП с указанным положением: {visibleCount}.
            </p>
          </div>

          <button type="button" className={styles.closeButton} onClick={onClose}>
            Закрыть
          </button>
        </div>

        <div className={styles.legend}>
          <span className={styles.legendItem}><span className={styles.activeDot} />Активный</span>
          <span className={styles.legendItem}><span className={styles.inactiveDot} />Неактивный</span>
        </div>

        <div className={styles.mapBox}>
          <CheckpointMap
            checkpoints={checkpoints}
            center={center}
            zoom={DEFAULT_MAP_ZOOM}
            selectedCheckpointId={checkpoint.id}
          />
        </div>
      </div>
    </div>
  );
}
