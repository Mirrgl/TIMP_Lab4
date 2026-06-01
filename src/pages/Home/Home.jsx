import { useNavigate } from "react-router-dom";
import { useState, useEffect, useCallback } from "react";
import IncidentCard from "../../components/IncidentCard/IncidentCard";
import styles from "./Home.module.css";
import Spinner from "../../components/Spinner/Spinner";
import { api } from "../../utilities/api";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../components/Toast/Toast";

export default function Home() {
  const navigate = useNavigate();
  const { user, isAdmin, logout } = useAuth();
  const { push } = useToast();

  const [isLoading, setIsLoading] = useState(true);
  const [incidents, setIncidents] = useState([]);
  const [page, setPage] = useState(1);
  const [limit] = useState(6);
  const [totalPages, setTotalPages] = useState(0);
  const [filters, setFilters] = useState({ search: "", state: "", threatLevel: "" });
  const [filterOptions, setFilterOptions] = useState({ states: [], threatLevels: [] });

  const loadFilters = useCallback(async () => {
    try {
      const res = await api.get("/reference/filters");
      setFilterOptions(res.data.data);
    } catch {
      // silently ignore
    }
  }, []);

  const loadData = useCallback(async () => {
    try {
      setIsLoading(true);
      const params = new URLSearchParams();
      params.append("page", String(page));
      params.append("limit", String(limit));
      if (filters.search) params.append("search", filters.search);
      if (filters.state) params.append("state", filters.state);
      if (filters.threatLevel) params.append("threatLevel", filters.threatLevel);
      const res = await api.get(`/incidents?${params.toString()}`);
      setIncidents(res.data.data);
      setTotalPages(res.data.pagination.totalPages);
    } catch (err) {
      push(err.response?.data?.error?.message || "Ошибка загрузки данных", "error");
    } finally {
      setIsLoading(false);
    }
  }, [page, limit, filters, push]);

  useEffect(() => {
    loadFilters();
  }, [loadFilters]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  function handleFilterChange(key, value) {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setPage(1);
  }

  function handleResetFilters() {
    setFilters({ search: "", state: "", threatLevel: "" });
    setPage(1);
  }

  async function onDelete(id) {
    if (!window.confirm("Удалить инцидент?")) return;
    try {
      await api.delete(`/incidents/${id}`);
      push("Инцидент удалён", "success");
      loadData();
    } catch (err) {
      push(err.response?.data?.error?.message || "Ошибка удаления", "error");
    }
  }

  function handleLogout() {
    logout();
    navigate("/login");
  }

  if (isLoading && incidents.length === 0) {
    return <Spinner />;
  }

  return (
    <section className={styles.homePage}>
      <div className={styles.homeHeader}>
        <div className={styles.homeTitleBlock}>
          <span className={styles.homeSubtitle}>Панель контроля</span>
          <h1 className={styles.homeTitle}>Список инцидентов</h1>
          {user && (
            <span style={{ fontSize: "14px", color: "#6b7280", marginTop: "4px" }}>
              Вы вошли как <strong>{user.username}</strong> ({user.role})
            </span>
          )}
        </div>
        <div className={styles.headerActions}>
          {isAdmin && (
            <button
              type="button"
              className={styles.addCheckpointButton}
              onClick={() => navigate("/incidents/new")}
            >
              + Добавить инцидент
            </button>
          )}
          <button type="button" className={styles.logoutButton} onClick={handleLogout}>
            Выйти
          </button>
        </div>
      </div>

      <div className={styles.filters}>
        <input
          type="text"
          placeholder="Поиск по описанию/типу"
          className={styles.filterInput}
          value={filters.search}
          onChange={(e) => handleFilterChange("search", e.target.value)}
        />
        <select
          className={styles.filterSelect}
          value={filters.state}
          onChange={(e) => handleFilterChange("state", e.target.value)}
        >
          <option value="">Все состояния</option>
          {filterOptions.states.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
        <select
          className={styles.filterSelect}
          value={filters.threatLevel}
          onChange={(e) => handleFilterChange("threatLevel", e.target.value)}
        >
          <option value="">Все уровни угрозы</option>
          {filterOptions.threatLevels.map((t) => (
            <option key={t} value={t}>{t}</option>
          ))}
        </select>
        <button type="button" className={styles.filterReset} onClick={handleResetFilters}>
          Сбросить
        </button>
      </div>

      <section className={styles.homeListWrapper}>
        {isLoading && incidents.length > 0 && <Spinner />}
        {!isLoading && incidents.length === 0 && (
          <p style={{ color: "#6b7280", fontSize: "16px" }}>Ничего не найдено</p>
        )}
        <ul className={styles.homeList}>
          {incidents.map((inc) => (
            <li key={inc.id}>
              <IncidentCard
                {...inc}
                onEdit={() => navigate(`/incidents/${inc.id}`)}
                onDelete={onDelete}
                canEdit={isAdmin}
              />
            </li>
          ))}
        </ul>
      </section>

      {totalPages > 1 && (
        <div className={styles.pagination}>
          <button
            type="button"
            className={styles.pageButton}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page <= 1}
          >
            ← Назад
          </button>
          <span className={styles.pageInfo}>
            Страница {page} из {totalPages}
          </span>
          <button
            type="button"
            className={styles.pageButton}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page >= totalPages}
          >
            Вперёд →
          </button>
        </div>
      )}
    </section>
  );
}
