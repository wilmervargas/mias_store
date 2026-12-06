p=r"dashboard/src/components/dashboard/CrudDeudasCobros.jsx"
t=open(p,encoding="utf-8").read()
# fix broken subtitulo
import re
t2=re.sub(r"subtitulo=\{Pedido.*?\}", "subtitulo={`Pedido ${waDe.numero_pedido || '—'} · ${waDe.cliente_nombre || 'Cliente'}`}", t, count=1)
if t2==t:
    print('NOT FOUND')
else:
    open(p,'w',encoding='utf-8').write(t2)
    print('ok')