import { useState, useEffect, useCallback } from "react";
import { useForm } from "react-hook-form";
import { api } from "../utilities/api";
import { useToast } from "../components/Toast/Toast";

function toDateTimeLocal(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function useIncidentForm({ initialData, onSubmit }) {
  const { push } = useToast();
  const [events, setEvents] = useState([]);
  const [sources, setSources] = useState([]);
  const [states, setStates] = useState([]);
  const [threatLevels, setThreatLevels] = useState([]);
  const [loadError, setLoadError] = useState(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setValue,
    reset,
  } = useForm({ mode: "onBlur" });

  const loadReferences = useCallback(async () => {
    try {
      const [eRes, sRes, fRes] = await Promise.all([
        api.get("/reference/events"),
        api.get("/reference/sources"),
        api.get("/reference/filters"),
      ]);
      setEvents(eRes.data.data);
      setSources(sRes.data.data);
      setStates(fRes.data.data.states);
      setThreatLevels(fRes.data.data.threatLevels);
    } catch (err) {
      setLoadError("Не удалось загрузить справочники");
      push(err.response?.data?.error?.message || "Ошибка загрузки справочников", "error");
    }
  }, [push]);

  useEffect(() => {
    loadReferences();
  }, [loadReferences]);

  // При изменении initialData сбрасываем форму (для режима редактирования).
  useEffect(() => {
    if (initialData) {
      reset({
        eventId: initialData.eventId ?? "",
        sourceId: initialData.sourceId ?? "",
        datetime: toDateTimeLocal(initialData.datetime),
        type: initialData.type ?? "",
        threatLevel: initialData.threatLevel ?? "",
        state: initialData.state ?? "",
        description: initialData.description ?? "",
      });
    } else {
      reset({
        eventId: "",
        sourceId: "",
        datetime: "",
        type: "",
        threatLevel: "",
        state: "",
        description: "",
      });
    }
  }, [initialData, reset]);

  const submit = handleSubmit(async (values) => {
    const payload = {
      eventId: Number(values.eventId),
      sourceId: Number(values.sourceId),
      datetime: values.datetime ? new Date(values.datetime).toISOString() : "",
      type: values.type?.trim() || undefined,
      threatLevel: values.threatLevel || undefined,
      state: values.state || undefined,
      description: values.description?.trim() || undefined,
    };
    await onSubmit(payload);
  });

  return {
    register,
    errors,
    isSubmitting,
    events,
    sources,
    states,
    threatLevels,
    loadError,
    submit,
    setValue,
  };
}
