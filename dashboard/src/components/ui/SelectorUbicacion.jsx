import { Select } from './Campo';

const nombreVisible = (u) => u?.ruta_nombre || u?.ruta || u?.codigo || '';

/**
 * Selector de ubicación reutilizable.
 * Muestra la ruta legible completa y, opcionalmente, el stock.
 */
const SelectorUbicacion = ({
  ubicaciones = [],
  value = '',
  onChange,
  vacio = 'Selecciona una ubicación...',
  mostrarStock = false,
  disabled = false,
  required = false,
  className = '',
  name,
}) => {
  const lista = [...ubicaciones].sort((a, b) => String(a.ruta || '').localeCompare(String(b.ruta || '')));

  return (
    <Select
      name={name}
      value={value}
      onChange={onChange}
      disabled={disabled}
      required={required}
      className={className}
    >
      <option value="">{vacio}</option>
      {lista.map((u) => {
        const stock = mostrarStock && u.unidades !== undefined
          ? ` · ${Number(u.unidades || 0).toLocaleString('es-VE')} und.`
          : '';
        return (
          <option key={u.id} value={u.id}>
            {nombreVisible(u)}{stock}
          </option>
        );
      })}
    </Select>
  );
};

export default SelectorUbicacion;
