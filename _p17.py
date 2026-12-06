p=r"dashboard/src/components/dashboard/CrudPedidos.jsx"
t=open(p,encoding="utf-8").read()
old = """                <Boton variante="neutral" tamano="sm" icono="ojo" onClick={() => abrirVer(c)} aria-label="Ver" title="Ver" />
                <Boton variante="neutral" tamano="sm" icono="whatsapp" onClick={() => abrirWhatsApp(c)} aria-label="WhatsApp" title="Enviar mensaje por WhatsApp" className="!bg-green-50 !border-green-200 !text-green-700 hover:!bg-green-100 dark:!bg-green-500/10 dark:!border-green-500/30 dark:!text-green-300" />"""
new = """                <Boton variante="neutral" tamano="sm" icono="ojo" onClick={() => abrirVer(c)} aria-label="Ver" title="Ver" />
                {(c.tipo_pago || 'contado') !== 'credito' && (
                  <Boton variante="neutral" tamano="sm" icono="whatsapp" onClick={() => abrirWhatsApp(c)} aria-label="WhatsApp" title="Enviar mensaje por WhatsApp" className="!bg-green-50 !border-green-200 !text-green-700 hover:!bg-green-100 dark:!bg-green-500/10 dark:!border-green-500/30 dark:!text-green-300" />
                )}"""
if old not in t:
    print('not found')
else:
    open(p,'w',encoding='utf-8').write(t.replace(old,new,1))
    print('ok')