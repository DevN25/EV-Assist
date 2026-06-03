const ErrorFallback = ({ error, resetErrorBoundary }) => {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background text-white p-8">
      <h1 className="text-4xl font-bold text-red-500 mb-4">System Fault</h1>
      <p className="text-gray-400 mb-8 max-w-lg text-center">
        {error?.message || 'A catastrophic error occurred in the React rendering tree.'}
      </p>
      <button 
        onClick={resetErrorBoundary}
        className="px-6 py-3 bg-primary text-white font-semibold rounded-md hover:bg-blue-600 transition-colors"
      >
        Reboot Application
      </button>
    </div>
  );
};

export default ErrorFallback;
