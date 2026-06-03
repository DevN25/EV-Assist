const ErrorState = ({ message, onRetry }) => {
  return (
    <div className="p-4 rounded-lg bg-red-500/10 border border-red-500/20 text-center">
      <p className="text-red-400 text-sm mb-3">{message || 'An error occurred while loading data.'}</p>
      {onRetry && (
        <button 
          onClick={onRetry}
          className="px-4 py-2 bg-red-500/20 text-red-400 text-sm font-medium rounded hover:bg-red-500/30 transition-colors"
        >
          Try Again
        </button>
      )}
    </div>
  );
};

export default ErrorState;
