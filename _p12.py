p=r"dashboard/src/components/dashboard/CrudPedidos.jsx"
t=open(p,encoding="utf-8").read()

# add WA button near ver/editar actions - look for the "ojo" ver button in rows
old = """                  <Boton variante=\"neutral\" tamano=\"sm\" icono=\"ojo\" onClick={() => abrirVer(c)} aria-label=\"Ver\" title=\"Ver\" />"""
if old in t:
    new = old + """
                  <Boton variante=\"neutral\" tamano=\"sm\" icono=\"whatsapp\" onClick={() => abrirWhatsApp(c)} aria-label=\"WhatsApp\" title=\"Enviar mensaje por WhatsApp\" className=\"!bg-green-50 !border-green-200 !text-green-700 hover:!bg-green-100 dark:!bg-green-500/10 dark:!border-green-500/30 dark:!text-green-300\" />"""
    t=t.replace(old,new,1)
    print('btn ok')
else:
    print('btn not found')

# add modal before final </div> ); }
old = """    </div>
  );
}"""
new = r"""      {waDe && (
        <Modal titulo="Mensaje de WhatsApp" subtitulo={`Pedido ${waDe.numero_pedido || '—'} · ${waDe.cliente_nombre || 'Cliente'}`} icono="whatsapp" tono="exito" onClose={() => { if (!waEnviando) setWaDe(null); }} maxW="max-w-xl"
          footer={(<>
            <Boton variante="neutral" icono="copiar" onClick={copiarMensajeWa}>Copiar mensaje</Boton>
            <Boton variante="neutral" onClick={() => setWaDe(null)} disabled={waEnviando}>Cerrar</Boton>
            <Boton variante="exito" icono="whatsapp" onClick={enviarWhatsApp} cargando={waEnviando} disabled={!puedeEnviarWa}>Enviar WS</Boton>
          </>)}>
          <div className="space-y-4">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/40 p-3 text-sm">
              <div className="flex justify-between gap-3"><span className="text-slate-500">Cliente</span><span className="font-semibold text-slate-900 dark:text-white text-right">{waDe.cliente_nombre || '—'}</span></div>
              <div className="flex justify-between gap-3 mt-1"><span className="text-slate-500">Pedido</span><span className="font-semibold text-slate-900 dark:text-white">{waDe.numero_pedido || '—'}</span></div>
            </div>
            <Campo label="Telefono destino" hint="Solo digitos en formato internacional. Ej: 584244032682">
              <Input type="tel" inputMode="numeric" value={waTelefono} onChange={(e) => setWaTelefono(e.target.value)} placeholder="584244032682" autoComplete="off" />
            </Campo>
            <Campo label="Modo de envio" hint={waModo === 'auto' ? 'Se envia automaticamente desde el numero vinculado en WhatsApp Web (servicio ws).' : 'Se abre WhatsApp Web en una pestaña nueva con el mensaje listo para enviar.'}>
              <div className="grid grid-cols-2 gap-2">
                <button type="button" onClick={() => setWaModo('auto')} className={`rounded-xl border px-3 py-2 text-xs font-bold transition ${waModo === 'auto' ? 'border-emerald-500 bg-emerald-50 text-emerald-700 dark:border-emerald-500/40 dark:bg-emerald-500/15 dark:text-emerald-300' : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'}`}>Automatico</button>
                <button type="button" onClick={() => setWaModo('manual')} className={`rounded-xl border px-3 py-2 text-xs font-bold transition ${waModo === 'manual' ? 'border-sky-500 bg-sky-50 text-sky-700 dark:border-sky-500/40 dark:bg-sky-500/15 dark:text-sky-300' : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'}`}>Manual (WhatsApp Web)</button>
              </div>
            </Campo>
            <Campo label="Mensaje"><TextArea rows={10} value={waMensaje} onChange={(e) => setWaMensaje(e.target.value)} /></Campo>
            {waResultado ? (
              <div className={`rounded-xl border p-3 text-sm ${waResultado.tipo === 'error' ? 'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300' : 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300'}`}>
                <p>{waResultado.texto}</p>
                {waResultado.tipo === 'error' ? <button type="button" onClick={abrirWhatsAppWeb} className="mt-2 inline-flex items-center gap-1.5 rounded-lg border border-sky-200 bg-sky-50 px-2.5 py-1.5 text-[11px] font-bold text-sky-700 transition hover:bg-sky-100 dark:border-sky-500/30 dark:bg-sky-500/10 dark:text-sky-300 dark:hover:bg-sky-500/20">Abrir WhatsApp Web (manual)</button> : null}
              </div>
            ) : null}
            {!waTelefono.trim() ? <p className="text-[11px] text-amber-600 dark:text-amber-400">El cliente no tiene telefono registrado. Puedes escribirlo en el campo de arriba.</p> : null}
          </div>
        </Modal>
      )}
    </div>
  );
}"""
if old not in t:
    print('modal not found')
else:
    t=t.replace(old,new)
    print('modal ok')
open(p,'w',encoding='utf-8').write(t)