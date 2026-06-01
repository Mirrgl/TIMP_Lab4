import styles from "./CheckpointMapMarker.module.css";

export default function CheckpointMapMarker({ checkpoint, selected, draft, onClick }) {
  return (
    <button
      type="button"
      className={`${styles.marker} ${checkpoint.status ? styles.active : styles.inactive} ${selected ? styles.selected : ""} ${draft ? styles.draft : ""}`}
      onClick={(event) => {
        event.stopPropagation();
        onClick?.(checkpoint);
      }}
      title={`${checkpoint.name}: ${checkpoint.status ? "Активный" : "Неактивный"}`}
    >
      <span className={styles.dot} />
      <span className={styles.name}>{checkpoint.name}</span>
    </button>
  );
}
