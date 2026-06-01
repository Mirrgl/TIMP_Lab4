import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import IncidentForm from "../../components/IncidentForm/IncidentForm";
import { useIncidentForm } from "../../hooks/useIncidentForm";
import { api } from "../../utilities/api";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../components/Toast/Toast";
import Spinner from "../../components/Spinner/Spinner";
import styles from "./Detail.module.css";

export default function Detail() {
  const navigate = useNavigate();
  const { id } = useParams();
  const { isAdmin } = useAuth();
  const { push } = useToast();

  const [incident, setIncident] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);

  useEffect(() => {
    async function load() {
      try {
        setIsLoading(true);
        const res = await api.get(`/incidents/${id}`);
        setIncident(res.data.data);
      } catch (err) {
        setLoadError(err.response?.data?.error?.message || "Ошибка загрузки");
        push(err.response?.data?.error?.message || "Ошибка загрузки инцидента", "error");
      } finally {
        setIsLoading(false);
      }
    }
    load();
  }, [id, push]);

  const form = useIncidentForm({
    initialData: incident,
    onSubmit: async (data) => {
      try {
        await api.put(`/incidents/${id}`, data);
        push("Инцидент обновлён", "success");
        navigate("/");
      } catch (err) {
        const msg = err.response?.data?.error?.message || "Ошибка сохранения";
        push(msg, "error");
        throw err;
      }
    },
  });

  if (isLoading) return <Spinner />;
  if (loadError) {
    return (
      <div className={styles.page}>
        <div className={styles.card}>
          <h2 className={styles.title}>Ошибка</h2>
          <p>{loadError}</p>
          <button className={styles.backButton} onClick={() => navigate("/")}>
            На главную
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <div className={styles.header}>
          <h1 className={styles.title}>Инцидент #{id}</h1>
          {!isAdmin && (
            <span className={styles.badge}>Только просмотр</span>
          )}
        </div>
        <IncidentForm
          {...form}
          onSubmit={form.submit}
          submitLabel="Сохранить"
          readOnly={!isAdmin}
        />
        <button className={styles.backButton} onClick={() => navigate("/")}>
          ← Назад
        </button>
      </div>
    </div>
  );
}
