
import { useState } from "react";

import { ToastContext } from "./toastContext";


export const ToastProvider = ({ children }) => {

  const [toast, setToast] = useState(null);


  // Display a temporary toast notification at the bottom-right corner

  const showToast = (message, type = "success") => {

    const id = Date.now();
    setToast({ id, message, type });

    setTimeout(() => {
      setToast((current) => (current?.id === id ? null : current));
    }, 3000);

  };


  return (

    <ToastContext.Provider value={{ showToast }}>

      {children}

      {toast && (
        <div
          key={toast.id}
          className={`toast-banner toast-${toast.type}`}
          role="status"
        >

          <span className="toast-dot" />
          <span>{toast.message}</span>

        </div>
      )}

    </ToastContext.Provider>

  );

};
