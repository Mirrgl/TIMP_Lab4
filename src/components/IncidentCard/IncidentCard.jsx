import styles from "./IncidentCard.module.css";
import pencilIcon from "../../images/pencil.png";
import trashIcon from "../../images/trash.png";

function formatDate(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  return d.toLocaleString("ru-RU", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function stateClass(state) {
  if (state === "Ликвидирован") return styles.stateResolved;
  if (state === "В работе") return styles.stateInProgress;
  return styles.stateDefault;
}

export default function IncidentCard({
  id,
  type,
  eventName,
  sourceName,
  sourceType,
  datetime,
  threatLevel,
  state,
  description,
  onEdit,
  onDelete,
  canEdit,
}) {
  return (
    <div className={styles.card}>
      <div className={styles.content}>
        <h2 className={styles.title}>{type || "Инцидент"}</h2>
        <p className={styles.text}>
          Мероприятие: <span className={styles.value}>{eventName}</span>
        </p>
        <p className={styles.text}>
          Источник: <span className={styles.value}>{sourceName}</span>
          {sourceType ? ` (${sourceType})` : ""}
        </p>
        <p className={styles.text}>
          Дата: <span className={styles.value}>{formatDate(datetime)}</span>
        </p>
        <p className={styles.text}>
          Уровень угрозы: <span className={styles.value}>{threatLevel || "—"}</span>
        </p>
        {description && (
          <p className={styles.description}>{description}</p>
        )}
      </div>

      <div className={`${styles.status} ${stateClass(state)}`}>
        {state || "Неизвестно"}
      </div>

      {canEdit && (
        <div className={styles.actions}>
          <button
            type="button"
            className={styles.iconButton}
            aria-label="Редактировать"
            onClick={() => onEdit(id)}
          >
            <img src={pencilIcon} alt="" className={styles.icon} />
          </button>
          <button
            type="button"
            className={styles.iconButton}
            aria-label="Удалить"
            onClick={() => onDelete(id)}
          >
            <img src={trashIcon} alt="" className={styles.icon} />
          </button>
        </div>
      )}
    </div>
  );
}
