import styles from "./Register.module.css";
import { useForm } from "react-hook-form";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../components/Toast/Toast";

export default function Register() {
  const navigate = useNavigate();
  const { register: registerUser } = useAuth();
  const { push } = useToast();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setError,
  } = useForm({ mode: "onSubmit" });

  const onSubmit = handleSubmit(async (values) => {
    if (values.password !== values.confirmPassword) {
      setError("confirmPassword", {
        type: "validate",
        message: "Пароли не совпадают",
      });
      return;
    }

    const result = await registerUser(values.username, values.email, values.password);
    if (result.ok) {
      push("Регистрация прошла успешно!", "success");
      navigate("/");
    } else {
      if (result.details) {
        Object.entries(result.details).forEach(([field, msg]) => {
          setError(field, { type: "server", message: msg });
        });
      } else {
        setError("root.serverError", {
          type: "server",
          message: result.message || "Ошибка регистрации",
        });
      }
    }
  });

  return (
    <main className={styles.page}>
      <section className={styles.card}>
        <div className={styles.header}>
          <h1 className={styles.title}>Регистрация</h1>
          <p className={styles.subtitle}>Создание аккаунта в системе учёта инцидентов</p>
        </div>

        <form className={styles.form} onSubmit={onSubmit}>
          <div className={styles.field}>
            <label htmlFor="username" className={styles.label}>Логин</label>
            <input
              id="username"
              type="text"
              className={styles.input}
              placeholder="Придумайте логин"
              {...register("username", {
                required: "Пустой логин",
                minLength: { value: 3, message: "Минимум 3 символа" },
              })}
            />
            {errors.username && (
              <p style={{ color: "red", fontSize: "14px", margin: "0px" }}>
                {errors.username?.message}
              </p>
            )}
          </div>

          <div className={styles.field}>
            <label htmlFor="email" className={styles.label}>Email</label>
            <input
              id="email"
              type="email"
              className={styles.input}
              placeholder="example@mail.ru"
              {...register("email", {
                required: "Пустой email",
                pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: "Некорректный email" },
              })}
            />
            {errors.email && (
              <p style={{ color: "red", fontSize: "14px", margin: "0px" }}>
                {errors.email?.message}
              </p>
            )}
          </div>

          <div className={styles.field}>
            <label htmlFor="password" className={styles.label}>Пароль</label>
            <input
              id="password"
              type="password"
              className={styles.input}
              placeholder="Минимум 6 символов"
              {...register("password", {
                required: "Пустой пароль",
                minLength: { value: 6, message: "Минимум 6 символов" },
              })}
            />
            {errors.password && (
              <p style={{ color: "red", fontSize: "14px", margin: "0px" }}>
                {errors.password?.message}
              </p>
            )}
          </div>

          <div className={styles.field}>
            <label htmlFor="confirmPassword" className={styles.label}>Подтвердите пароль</label>
            <input
              id="confirmPassword"
              type="password"
              className={styles.input}
              placeholder="Повторите пароль"
              {...register("confirmPassword", { required: "Подтвердите пароль" })}
            />
            {errors.confirmPassword && (
              <p style={{ color: "red", fontSize: "14px", margin: "0px" }}>
                {errors.confirmPassword?.message}
              </p>
            )}
          </div>

          {errors.root?.serverError && (
            <p style={{ color: "red", fontSize: "14px", margin: "0px" }}>
              {errors.root?.serverError.message}
            </p>
          )}

          <button type="submit" className={styles.button} disabled={isSubmitting}>
            {isSubmitting ? "Регистрация..." : "Зарегистрироваться"}
          </button>

          <p style={{ textAlign: "center", margin: 0, fontSize: "14px", color: "#6b7280" }}>
            Уже есть аккаунт?{" "}
            <Link to="/login" style={{ color: "#111827", fontWeight: 700 }}>Войти</Link>
          </p>
        </form>
      </section>
    </main>
  );
}
