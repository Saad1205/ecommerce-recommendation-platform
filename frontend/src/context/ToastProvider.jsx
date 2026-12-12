
import { useState } from "react";

import { ToastContext } from "./toastContext";


export const ToastProvider = ({ children }) => {

  const [toast, setToast] = useState(null);


  // Display an accessible toast notification that auto-dismisses after ~2 seconds

  const showToast = (message, type = "success") => {

    const id = Date.now();
    setToast({ id, message, type });

    setTimeout(() => {
      setToast((current) => (current?.id === id ? null : current));
    }, 2200);

  };


  return (

    <ToastContext.Provider value={{ showToast }}>

      {children}

      {toast && (
        <div
          key={toast.id}
          className={`toast-banner toast-${toast.type}`}
          role="status"
          aria-live="polite"
        >

          <span className="toast-dot" aria-hidden="true" />
          <span>{toast.message}</span>

        </div>
      )}

    </ToastContext.Provider>

  );

};
