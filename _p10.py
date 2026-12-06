p=r"dashboard/src/components/dashboard/CrudPedidos.jsx"
t=open(p,encoding="utf-8").read()

old = "export default function CrudPedidos() {"
if old not in t:
    print('not found')
    raise SystemExit(1)
new = r"""const normalizarTelefonoWa = (tel) => {
  let d = String(tel || '').replace(/\D/g, '');
  if (!d) return '';
  if (d.startsWith('0')) d = `58${d.slice(1)}`;
  if (!d.startsWith('58') && d.length === 10 && d.startsWith('4')) d = `58${d}`;
  return d;
};

const construirMensajePago = ({ empresa, pedido, pago }) => {
  const nombreEmpresa = (empresa?.nombre_comercial || empresa?.razon_social || 'Nuestra empresa').trim();
  const cliente = pedido?.cliente_nombre || '-';
  const numero = pedido?.numero_pedido || '-';
  const factura = pedido?.factura_numero || '-';
  const fecha = fmtFecha(pedido?.fecha_pedido);
  const total = fmtUSD(pedido?.total);
  const tipoPago = pedido?.tipo_pago === 'credito' ? 'Crédito' : 'Contado';
  const tipoEntrega = pedido?.tipo_entrega || (Number(pedido?.es_delivery) ? 'Delivery Pago' : 'Local');
  const lineas = [
    `*${nombreEmpresa}*`, '',
    `Hola *${cliente}*,`,
    'Le confirmamos que ya registramos su pago. ¡Gracias por su pago!',
    '',
    '*Datos del pedido:*',
    `• *Cliente:* ${cliente}`,
    `• *Pedido:* ${numero}`,
    `• *Factura:* ${factura}`,
    `• *Fecha:* ${fecha}`,
    `• *Tipo de pago:* ${tipoPago}`,
    `• *Tipo de entrega:* ${tipoEntrega}`,
    `• *Monto pagado:* ${total}`,
  ];
  if (pago) {
    lineas.push('', '*Detalle del pago:*');
    if (pago.fecha_pago) lineas.push(`• *Fecha de pago:* ${fmtFecha(pago.fecha_pago)}`);
    if (pago.forma_pago) lineas.push(`• *Forma de pago:* ${pago.forma_pago}`);
    if (pago.banco) lineas.push(`• *Banco:* ${pago.banco}`);
    if (pago.referencia) lineas.push(`• *Referencia:* ${pago.referencia}`);
    if (pago.cedula) lineas.push(`• *CI/RIF:* ${pago.cedula}`);
    if (pago.titular) lineas.push(`• *Titular:* ${pago.titular}`);
    if (pago.correo) lineas.push(`• *Correo:* ${pago.correo}`);
    if (pago.notas) lineas.push(`• *Notas:* ${pago.notas}`);
  }
  lineas.push('', 'Quedamos atentos para cualquier consulta.');
  return lineas.join('\n');
};

export default function CrudPedidos() {"""
t=t.replace(old,new,1)
open(p,'w',encoding='utf-8').write(t)
print('ok')