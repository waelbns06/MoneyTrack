import { useEffect, useRef, useState } from "react";
import { STORAGE_KEY, seed, validate } from "./domain";
export function download(name, content, type = "application/json") {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
export function useMoneyTrack() {
  const [initial] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return {
        data: raw ? validate(JSON.parse(raw)) : seed(),
        error: "",
        blocked: false,
      };
    } catch {
      return {
        data: seed(),
        error:
          "No se han podido leer los datos guardados. Se muestran ejemplos temporales. Descarga la copia original en Datos y preferencias antes de restablecer.",
        blocked: true,
      };
    }
  });
  const [data, setData] = useState(initial.data),
    [notice, setNotice] = useState(initial.error),
    [toast, setToast] = useState("");
  const ref = useRef(data),
    blocked = useRef(initial.blocked);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 3500);
    return () => clearTimeout(t);
  }, [toast]);
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key !== STORAGE_KEY) return;
      try {
        if (!e.newValue) throw Error();
        const next = validate(JSON.parse(e.newValue));
        ref.current = next;
        setData(next);
        blocked.current = false;
        setNotice("Datos actualizados desde otra pestaña.");
      } catch {
        blocked.current = true;
        setNotice(
          "Los datos han cambiado en otra pestaña y no se pueden leer. Recarga o restaura una copia antes de seguir.",
        );
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);
  function commit(change, message = "Cambios guardados", reset = false) {
    if (blocked.current && !reset)
      throw Error(
        "Primero recupera o restablece los datos en Datos y preferencias.",
      );
    const next = validate(
      typeof change === "function" ? change(ref.current) : change,
    );
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      blocked.current = false;
      setNotice("");
    } catch {
      setNotice(
        "El navegador no permite guardar los cambios. Se conservarán solo durante esta sesión; exporta una copia.",
      );
    }
    ref.current = next;
    setData(next);
    setToast(message);
  }
  function backup() {
    let raw;
    try {
      raw = blocked.current ? localStorage.getItem(STORAGE_KEY) : null;
    } catch {}
    download(
      "MoneyTrack_copia.json",
      raw || JSON.stringify(ref.current, null, 2),
    );
  }
  return { data, commit, notice, toast, backup };
}
