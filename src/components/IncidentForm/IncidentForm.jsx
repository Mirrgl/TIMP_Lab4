import styles from "./IncidentForm.module.css";

export default function IncidentForm({
  register,
  errors,
  isSubmitting,
  events,
  sources,
  states,
  threatLevels,
  onSubmit,
  submitLabel = "Сохранить",
  readOnly = false,
}) {
  return (
    <form className={styles.form} onSubmit={onSubmit}>
      <div className={styles.grid}>
        <div className={styles.field}>
          <label className={styles.label}>Мероприятие *</label>
          <select
            className={styles.select}
            disabled={readOnly}
            {...register("eventId", { required: "Выберите мероприятие" })}
          >
            <option value="">— Выберите —</option>
            {events.map((e) => (
              <option key={e.id} value={e.id}>{e.name}</option>
            ))}
          </select>
          {errors.eventId && <span className={styles.error}>{errors.eventId.message}</span>}
        </div>

        <div className={styles.field}>
          <label className={styles.label}>Источник *</label>
          <select
            className={styles.select}
            disabled={readOnly}
            {...register("sourceId", { required: "Выберите источник" })}
          >
            <option value="">— Выберите —</option>
            {sources.map((s) => (
              <option key={s.id} value={s.id}>{s.name} ({s.type})</option>
            ))}
          </select>
          {errors.sourceId && <span className={styles.error}>{errors.sourceId.message}</span>}
        </div>

        <div className={styles.field}>
          <label className={styles.label}>Дата и время *</label>
          <input
            type="datetime-local"
            className={styles.input}
            disabled={readOnly}
            {...register("datetime", { required: "Укажите дату и время" })}
          />
          {errors.datetime && <span className={styles.error}>{errors.datetime.message}</span>}
        </div>

        <div className={styles.field}>
          <label className={styles.label}>Тип инцидента</label>
          <input
            type="text"
            className={styles.input}
            placeholder="Например, Драка"
            disabled={readOnly}
            {...register("type")}
          />
        </div>

        <div className={styles.field}>
          <label className={styles.label}>Степень угрозы</label>
          <select className={styles.select} disabled={readOnly} {...register("threatLevel")}>
            <option value="">— Не указана —</option>
            {threatLevels.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </div>

        <div className={styles.field}>
          <label className={styles.label}>Состояние</label>
          <select className={styles.select} disabled={readOnly} {...register("state")}>
            <option value="">— Не указано —</option>
            {states.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
      </div>

      <div className={styles.field}>
        <label className={styles.label}>Описание</label>
        <textarea
          className={styles.textarea}
          rows={5}
          placeholder="Подробное описание инцидента..."
          disabled={readOnly}
          {...register("description")}
        />
      </div>

      {!readOnly && (
        <button type="submit" className={styles.button} disabled={isSubmitting}>
          {isSubmitting ? "Сохранение..." : submitLabel}
        </button>
      )}
    </form>
  );
}
