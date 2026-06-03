export const SkeletonCard = ({ type = 'generic' }) => {
  if (type === 'vehicle') {
    return (
      <div className="rounded-xl border border-gray-800 bg-[#0A0A0A] p-6 animate-pulse">
        <div className="flex justify-between items-start mb-4">
          <div>
            <div className="h-6 w-32 bg-gray-800 rounded mb-2"></div>
            <div className="h-4 w-48 bg-gray-800 rounded"></div>
          </div>
          <div className="h-6 w-20 bg-gray-800 rounded-full"></div>
        </div>
        <div className="flex space-x-2 mb-6">
          <div className="h-6 w-16 bg-gray-800 rounded"></div>
          <div className="h-6 w-16 bg-gray-800 rounded"></div>
        </div>
        <div className="h-8 w-full bg-gray-800 rounded mt-auto"></div>
      </div>
    );
  }

  if (type === 'metric') {
    return (
      <div className="rounded-xl border border-gray-800 bg-[#0A0A0A] p-6 animate-pulse flex flex-col">
        <div className="h-4 w-24 bg-gray-800 rounded mb-8"></div>
        <div className="h-8 w-16 bg-gray-800 rounded mt-auto"></div>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-gray-800 bg-[#0A0A0A] p-6 animate-pulse">
      <div className="h-4 w-3/4 bg-gray-800 rounded mb-4"></div>
      <div className="h-4 w-1/2 bg-gray-800 rounded mb-4"></div>
      <div className="h-24 w-full bg-gray-800 rounded"></div>
    </div>
  );
};
