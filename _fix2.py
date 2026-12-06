p=r"dashboard/src/components/dashboard/CrudDeudasCobros.jsx"
t=open(p,encoding="utf-8").read()
# fix broken template literals (powershell mangled ${} )
t=t.replace("""                <button type="button" onClick={() => setWaModo('auto')} className={
ounded-xl border px-3 py-2 text-xs font-bold transition }>Automatico</button>
                <button type="button" onClick={() => setWaModo('manual')} className={
ounded-xl border px-3 py-2 text-xs font-bold transition }>Manual (WhatsApp Web)</button>""",
"""                <button type="button" onClick={() => setWaModo('auto')} className={`rounded-xl border px-3 py-2 text-xs font-bold transition ${waModo === 'auto' ? 'border-emerald-500 bg-emerald-50 text-emerald-700 dark:border-emerald-500/40 dark:bg-emerald-500/15 dark:text-emerald-300' : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'}`}>Automatico</button>
                <button type="button" onClick={() => setWaModo('manual')} className={`rounded-xl border px-3 py-2 text-xs font-bold transition ${waModo === 'manual' ? 'border-sky-500 bg-sky-50 text-sky-700 dark:border-sky-500/40 dark:bg-sky-500/15 dark:text-sky-300' : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'}`}>Manual (WhatsApp Web)</button>""")

t=t.replace("""              <div className={
ounded-xl border p-3 text-sm }>""",
"""              <div className={`rounded-xl border p-3 text-sm ${waResultado.tipo === 'error' ? 'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300' : 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300'}`}>""")
open(p,'w',encoding='utf-8').write(t)
print('ok')