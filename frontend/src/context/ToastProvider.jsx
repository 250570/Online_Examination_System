import { useCallback, useRef, useState } from "react";
import { ToastContext } from "./ToastContext";
import ToastContainer from "../components/ui/ToastContainer";

const MAX_VISIBLE = 3;

export default function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const counter = useRef(0);

  const dismiss = useCallback((id) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  const showToast = useCallback(
    (message, type = "success") => {
      counter.current += 1;
      const id = counter.current;
      setToasts((current) =>
        [...current, { id, message, type }].slice(-MAX_VISIBLE),
      );
      setTimeout(() => dismiss(id), type === "error" ? 7000 : 4000);
    },
    [dismiss],
  );

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <ToastContainer toasts={toasts} onDismiss={dismiss} />
    </ToastContext.Provider>
  );
}
