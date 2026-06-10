import { useUIStore } from '../../stores/useUIStore';

const GlobalModal = () => {
  const { activeModal, modalProps, closeModal } = useUIStore();

  if (!activeModal) return null;

  const renderContent = () => {
    switch(activeModal) {
      case 'COMING_SOON':
        return (
          <div className="text-center p-4">
             <div className="mx-auto bg-primary/10 w-16 h-16 flex items-center justify-center rounded-full mb-4 ring-1 ring-primary/30">
                <span className="text-primary text-2xl animate-[spin_4s_linear_infinite]">🧭</span>
             </div>
             <h2 className="text-2xl font-bold mb-3 text-white tracking-tight">{modalProps.title || 'Coming Soon'}</h2>
             <p className="text-gray-400 mb-8 text-sm leading-relaxed">{modalProps.content || 'This feature is currently under active development.'}</p>
             <button 
               onClick={closeModal} 
               className="px-4 py-2.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-white w-full font-bold transition-colors"
             >
               Got It
             </button>
          </div>
        );
      default:
        return (
          <div className="text-center">
            <h2 className="text-2xl font-bold mb-4 text-white">{modalProps.title || 'Modal Title'}</h2>
            <p className="text-gray-300 mb-6">{modalProps.content || 'Content goes here.'}</p>
            <button 
              onClick={closeModal} 
              className="px-4 py-2 bg-primary rounded hover:bg-blue-600 text-white w-full font-semibold"
            >
              Close
            </button>
          </div>
        );
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-md">
      <div className="bg-background border border-gray-700 rounded-xl shadow-2xl p-6 max-w-md w-full relative">
        <button 
          onClick={closeModal}
          className="absolute top-4 right-4 text-gray-400 hover:text-white"
        >
          ✕
        </button>
        {renderContent()}
      </div>
    </div>
  );
};

export default GlobalModal;
