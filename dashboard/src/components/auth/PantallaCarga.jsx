const PantallaCarga = () => (
  <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-indigo-50 via-fuchsia-50 to-indigo-100 px-4 dark:from-slate-950 dark:via-slate-950 dark:to-indigo-950">
    <div className="flex flex-col items-center gap-4">
      <div className="grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-indigo-600 to-indigo-600 text-lg font-black text-white shadow-lg shadow-indigo-500/30">
        MS
      </div>
      <div className="h-1.5 w-36 overflow-hidden rounded-full bg-indigo-100 dark:bg-slate-800">
        <div className="h-full w-1/2 animate-pulse rounded-full bg-gradient-to-r from-indigo-600 to-indigo-600" />
      </div>
      <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
        Verificando sesión...
      </p>
    </div>
  </div>
);

export default PantallaCarga;
