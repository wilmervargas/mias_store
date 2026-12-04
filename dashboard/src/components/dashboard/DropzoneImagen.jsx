import { useEffect, useState } from 'react';
import { imagenUrl } from '../../services/api';
import { useToast } from '../ui/ToastProvider';

const MAX = 6;
const PERMITIDOS = ['image/jpeg', 'image/png', 'image/webp'];

const DropzoneImagen = ({ imagenesActuales = [], onNuevosChange, onEliminarExistente, max = MAX, soloLectura = false }) => {
  const toast = useToast();
  const [nuevos, setNuevos] = useState([]); // { file, preview }

  useEffect(() => () => { nuevos.forEach((n) => URL.revokeObjectURL(n.preview)); }, [nuevos]);

  const totalActuales = imagenesActuales.length;
  const cupo = Math.max(0, max - totalActuales - nuevos.length);

  const agregar = (files) => {
    if (soloLectura) return;
    const lista = Array.from(files || []);
    const aceptados = [];
    for (const file of lista) {
      if (aceptados.length >= cupo) break;
      if (!PERMITIDOS.includes(file.type)) { toast.dialogo({ titulo: 'Formato no permitido', mensaje: 'Solo se permiten imágenes en formato JPG, PNG o WEBP.', tono: 'advertencia' }); continue; }
      if (file.size > 2 * 1024 * 1024) { toast.dialogo({ titulo: 'Imagen muy grande', mensaje: `"${file.name}" supera el límite de 2 MB. Selecciona una imagen más liviana.`, tono: 'advertencia' }); continue; }
      aceptados.push({ file, preview: URL.createObjectURL(file) });
    }
    if (!aceptados.length) return;
    const next = [...nuevos, ...aceptados];
    setNuevos(next);
    onNuevosChange?.(next.map((n) => n.file));
  };

  const quitarNuevo = (idx) => {
    const next = nuevos.filter((_, i) => i !== idx);
    setNuevos(next);
    onNuevosChange?.(next.map((n) => n.file));
  };

  return (
    <div
      className="space-y-2"
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => { e.preventDefault(); if (!soloLectura && cupo > 0) agregar(e.dataTransfer.files); }}
    >
      <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
        {imagenesActuales.map((img) => (
          <div key={`ex-${img.id}`} className="relative group rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900 overflow-hidden aspect-square">
            <img src={img.url || imagenUrl(img.imagen)} alt="producto" className="w-full h-full object-contain" />
            {!soloLectura && (
              <button type="button" onClick={() => onEliminarExistente?.(img.id)} className="absolute top-1 right-1 w-5 h-5 rounded-full bg-rose-600 text-white text-[10px] leading-none opacity-90 hover:opacity-100">×</button>
            )}
          </div>
        ))}
        {!soloLectura && nuevos.map((n, idx) => (
          <div key={`new-${idx}`} className="relative group rounded-lg border border-emerald-300 dark:border-emerald-700 bg-slate-100 dark:bg-slate-900 overflow-hidden aspect-square">
            <img src={n.preview} alt="nueva" className="w-full h-full object-contain" />
            <button type="button" onClick={() => quitarNuevo(idx)} className="absolute top-1 right-1 w-5 h-5 rounded-full bg-rose-600 text-white text-[10px] leading-none opacity-90 hover:opacity-100">×</button>
            <span className="absolute bottom-0 inset-x-0 text-[9px] text-center bg-emerald-600/80 text-white">Nueva</span>
          </div>
        ))}
        {!soloLectura && cupo > 0 && (
          <label className="relative flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-slate-300 hover:border-indigo-500 dark:border-slate-700 dark:hover:border-indigo-400 bg-slate-50 dark:bg-slate-950 cursor-pointer aspect-square transition-colors text-slate-500 dark:text-slate-400">
            <input
              type="file"
              multiple
              accept="image/png,image/jpeg,image/webp"
              onChange={(e) => { agregar(e.target.files); e.target.value = ''; }}
              className="absolute inset-0 opacity-0 cursor-pointer"
            />
            <span className="text-xl leading-none">+</span>
            <span className="text-[10px] mt-1">Agregar</span>
            <span className="text-[9px] text-slate-400 dark:text-slate-600">{totalActuales + nuevos.length}/{max}</span>
          </label>
        )}
      </div>
      {!soloLectura && (
        <div className="text-[10px] text-slate-400 dark:text-slate-600">JPG · PNG · WEBP · máx 2 MB · {totalActuales + nuevos.length}/{max}{cupo <= 0 ? ' · Máximo alcanzado' : ''}</div>
      )}
    </div>
  );
};

export default DropzoneImagen;
