p=r"dashboard/src/components/dashboard/CrudPedidos.jsx"
t=open(p,encoding="utf-8").read()
# add empresa state
old = """  const [items, setItems] = useState([]);
  const [cargando, setCargando] = useState(true);"""
if old in t:
    t=t.replace(old, """  const [items, setItems] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [empresa, setEmpresa] = useState(null);""",1)
    print('ok')
else:
    print('not found')
# add empresa fetch
old2 = """  useEffect(() => { cargar(); }, [cargar]);"""
if old2 in t:
    t=t.replace(old2, """  useEffect(() => { cargar(); }, [cargar]);

  useEffect(() => {
    api.get('empresa').then((res) => { if (res?.success && res.datos) setEmpresa(res.datos); }).catch(() => {});
  }, []);""",1)
    print('ok2')
else:
    print('not found2')
open(p,'w',encoding='utf-8').write(t)