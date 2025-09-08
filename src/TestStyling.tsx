import React from 'react';

const TestStyling: React.FC = () => {
  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
      <div className="bg-white p-8 rounded-xl shadow-2xl w-full max-w-lg mx-auto text-center">
        <h1 className="text-3xl font-bold text-slate-800 mb-4">Styling Test</h1>
        <p className="text-slate-600 mb-6">If you can see this styled component, Tailwind CSS is working correctly.</p>
        
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="bg-blue-100 p-4 rounded-lg">
            <p className="text-blue-800 font-semibold">Blue Box</p>
          </div>
          <div className="bg-green-100 p-4 rounded-lg">
            <p className="text-green-800 font-semibold">Green Box</p>
          </div>
        </div>
        
        <button className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-lg transition-colors">
          Test Button
        </button>
      </div>
    </div>
  );
};

export default TestStyling;