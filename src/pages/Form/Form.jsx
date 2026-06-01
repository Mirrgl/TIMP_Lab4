import { useNavigate } from "react-router-dom";
import IncidentForm from "../../components/IncidentForm/IncidentForm";
import { useIncidentForm } from "../../hooks/useIncidentForm";
import { api } from "../../utilities/api";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../components/Toast/Toast";
import styles from "./Form.module.css";

export default function Form() {
  const navigate = useNavigate();
  const { isAdmin } = useAuth();
  const { push } = useToast();

  const form = useIncidentForm({
    initialData: null,
    onSubmit: async (data) => {
      try {
        await api.post("/incidents", data);
        push("Инцидент создан", "success");
        navigate("/");
      } catch (err) {
        const msg = err.response?.data?.error?.message || "Ошибка создания";
        push(msg, "error");
        throw err;
      }
    },
  });

  if (!isAdmin) {
    return (
      <div className={styles.page}>
        <div className={styles.card}>
          <h1 className={styles.title}>Доступ запрещён</h1>
          <p>Создание инцидентов доступно только администраторам.</p>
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
        <h1 className={styles.title}>Новый инцидент</h1>
        <IncidentForm
          {...form}
          onSubmit={form.submit}
          submitLabel="Добавить"
        />
        <button className={styles.backButton} onClick={() => navigate("/")}>
          ← Назад
        </button>
      </div>
    </div>
  );
}
