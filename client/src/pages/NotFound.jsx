import React from 'react';
import { Link } from 'react-router-dom';
import { SearchX } from 'lucide-react';

const NotFound = () => {
  return (
    <div className="card min-h-[60vh] flex flex-col items-center justify-center text-center p-6">
      <div className="w-14 h-14 rounded-xl bg-slate-900/[0.05] flex items-center justify-center mb-5">
        <SearchX className="w-7 h-7 text-slate-400" />
      </div>
      <h2 className="font-display text-3xl text-slate-900 tracking-tight">
        Page not found
      </h2>
      <p className="mt-2 text-sm text-slate-500 max-w-md">
        We couldn't find the page you are looking for. Please check the URL or return to the main dashboard.
      </p>
      <div className="mt-6">
        <Link to="/" className="btn btn-primary">
          Back to overview
        </Link>
      </div>
    </div>
  );
};

export default NotFound;
