import { useEffect } from 'react';
import { useUIStore } from '../../stores/useUIStore';

const Toast = ({ id, message, type, duration }) => {
  const { clearToast } = useUIStore();

  useEffect(() => {
    if (duration > 0) {
      const timer = setTimeout(() => clearToast(id), duration);
      return () => clearTimeout(timer);
    }
  }, [id, duration, clearToast]);

  const typeStyles = {
    success: 'bg-green-600/90 text-white border-green-500',
    error: 'bg-red-600/90 text-white border-red-500',
    info: 'bg-primary/90 text-white border-primary',
    warning: 'bg-yellow-600/90 text-white border-yellow-500'
  };

  return (
    <div className={`pointer-events-auto w-full max-w-sm overflow-hidden rounded-lg shadow-lg ring-1 ring-black ring-opacity-5 mb-4 backdrop-blur-md border ${typeStyles[type] || typeStyles.info}`}>
      <div className="p-4 flex items-center justify-between">
        <div className="flex-1">
          <p className="text-sm font-medium">
            {typeof message === 'object' ? message?.message || JSON.stringify(message) : message}
          </p>
        </div>
        <button onClick={() => clearToast(id)} className="ml-4 text-white hover:text-gray-200 font-bold">
          ✕
        </button>
      </div>
    </div>
  );
};

const ToastContainer = () => {
  const { toasts } = useUIStore();

  return (
    <div className="pointer-events-none fixed top-4 right-4 z-50 flex flex-col items-end">
      {toasts.map(t => (
        <Toast key={t.id} {...t} />
      ))}
    </div>
  );
};

export default ToastContainer;
