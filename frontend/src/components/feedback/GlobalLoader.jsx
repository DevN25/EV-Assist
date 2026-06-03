import { useUIStore } from '../../stores/useUIStore';

const GlobalLoader = () => {
  const { isLoading, loadingText } = useUIStore();

  if (!isLoading) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm">
      <div className="flex flex-col items-center">
        <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-primary"></div>
        {loadingText && <p className="mt-4 text-primary font-semibold">{loadingText}</p>}
      </div>
    </div>
  );
};

export default GlobalLoader;
