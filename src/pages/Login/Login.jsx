import styles from "./Login.module.css";
import { useForm } from "react-hook-form";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../components/Toast/Toast";

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const { push } = useToast();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setError,
  } = useForm({ mode: "onSubmit" });

  const onSubmit = handleSubmit(async (values) => {
    const result = await login(values.username, values.password);
    if (result.ok) {
      push("Успешный вход!", "success");
      navigate("/");
    } else {
      setError("root.serverError", {
        type: "server",
        message: result.message || "Неверный логин или пароль",
      });
    }
  });

  return (
    <main className={styles.page}>
      <section className={styles.card}>
        <div className={styles.header}>
          <h1 className={styles.title}>Вход</h1>
          <p className={styles.subtitle}>Авторизация в системе учёта инцидентов</p>
        </div>

        <form className={styles.form} onSubmit={onSubmit}>
          <div className={styles.field}>
            <label htmlFor="username" className={styles.label}>Логин</label>
            <input
              id="username"
              type="text"
              className={styles.input}
              placeholder="Введите логин"
              {...register("username", { required: "Пустой логин" })}
            />
            {errors.username && (
              <p style={{ color: "red", fontSize: "14px", margin: "0px" }}>
                {errors.username?.message}
              </p>
            )}
          </div>

          <div className={styles.field}>
            <label htmlFor="password" className={styles.label}>Пароль</label>
            <input
              id="password"
              type="password"
              className={styles.input}
              placeholder="Введите пароль"
              {...register("password", { required: "Пустой пароль" })}
            />
            {errors.password && (
              <p style={{ color: "red", fontSize: "14px", margin: "0px" }}>
                {errors.password?.message}
              </p>
            )}
          </div>

          {errors.root?.serverError && (
            <p style={{ color: "red", fontSize: "14px", margin: "0px" }}>
              {errors.root?.serverError.message}
            </p>
          )}

          <button type="submit" className={styles.button} disabled={isSubmitting}>
            {isSubmitting ? "Вход..." : "Войти"}
          </button>

          <p style={{ textAlign: "center", margin: 0, fontSize: "14px", color: "#6b7280" }}>
            Нет аккаунта?{" "}
            <Link to="/register" style={{ color: "#111827", fontWeight: 700 }}>Зарегистрироваться</Link>
          </p>
        </form>
      </section>
    </main>
  );
}
