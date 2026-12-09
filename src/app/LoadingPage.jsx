export default function LoadingScreen() {
  return (
    <div className="min-h-screen w-full bg-[#F4F5F7] px-3 sm:px-5 lg:px-6 py-6">
      <div className="max-w-[1600px] mx-auto space-y-5 animate-pulse">
        {/* Skeleton header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="space-y-2">
            <div className="h-7 w-56 bg-slate-200 rounded-lg" />
            <div className="h-4 w-40 bg-slate-200/80 rounded-md" />
          </div>
          <div className="h-10 w-64 bg-slate-200 rounded-xl" />
        </div>

        {/* Skeleton 4 kartu KPI */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[0, 1, 2, 3].map((item) => (
            <div key={item} className="bg-white rounded-2xl p-5 border border-slate-200/70 space-y-4">
              <div className="flex items-center justify-between">
                <div className="h-4 w-24 bg-slate-200 rounded-md" />
                <div className="h-9 w-9 bg-slate-200 rounded-xl" />
              </div>
              <div className="h-8 w-20 bg-slate-200 rounded-lg" />
            </div>
          ))}
        </div>

        {/* Skeleton area konten utama */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-6 bg-white rounded-2xl p-5 border border-slate-200/70 space-y-4">
            <div className="h-5 w-44 bg-slate-200 rounded-md" />
            <div className="h-56 w-full bg-slate-100 rounded-xl" />
          </div>
          <div className="lg:col-span-3 bg-white rounded-2xl p-5 border border-slate-200/70 space-y-3">
            <div className="h-5 w-36 bg-slate-200 rounded-md" />
            <div className="h-16 w-full bg-slate-100 rounded-xl" />
            <div className="h-16 w-full bg-slate-100 rounded-xl" />
            <div className="h-16 w-full bg-slate-100 rounded-xl" />
          </div>
          <div className="lg:col-span-3 bg-white rounded-2xl p-5 border border-slate-200/70 space-y-4">
            <div className="h-5 w-36 bg-slate-200 rounded-md" />
            <div className="h-6 w-full bg-slate-200 rounded-lg" />
            <div className="h-6 w-full bg-slate-200 rounded-lg" />
            <div className="h-10 w-full bg-slate-100 rounded-xl mt-4" />
          </div>
        </div>
      </div>
    </div>
  );
}
