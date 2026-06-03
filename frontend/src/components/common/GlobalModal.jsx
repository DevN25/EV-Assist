import { useUIStore } from '../../stores/useUIStore';

const GlobalModal = () => {
  const { activeModal, modalProps, closeModal } = useUIStore();

  if (!activeModal) return null;

  const renderContent = () => {
    switch(activeModal) {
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
