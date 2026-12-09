import React from "react";
import { ChevronLeftIcon, ChevronRightIcon } from "./Icons";

export default function Pagination({ currentPage, totalPages, onNext, onPrev }) {
  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={onPrev}
        disabled={currentPage === 1}
        aria-label="Halaman sebelumnya"
        className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center border border-slate-200 rounded-xl text-[#141416] bg-white hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
      >
        <ChevronLeftIcon className="h-4 w-4" />
      </button>
      <span className="text-xs font-medium text-slate-600 px-2 tabular-nums">
        Hal {currentPage} / {totalPages}
      </span>
      <button
        type="button"
        onClick={onNext}
        disabled={currentPage === totalPages}
        aria-label="Halaman berikutnya"
        className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center border border-slate-200 rounded-xl text-[#141416] bg-white hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
      >
        <ChevronRightIcon className="h-4 w-4" />
      </button>
    </div>
  );
}
