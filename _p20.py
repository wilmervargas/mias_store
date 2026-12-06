p=r"dashboard/src/components/dashboard/ModuloWhatsApp.jsx"
t=open(p,encoding="utf-8").read()
old = """  useEffect(() => {
    cargarEstado();
    const interval = setInterval(() => {
      cargarEstado(true);
    }, 3000);
    return () => clearInterval(interval);
  }, []);"""
new = """  useEffect(() => {
    cargarEstado();
    const interval = setInterval(() => {
      if (document.visibilityState === 'visible') cargarEstado(true);
    }, 20000);
    return () => clearInterval(interval);
  }, []);"""
if old in t:
    open(p,'w',encoding='utf-8').write(t.replace(old,new))
    print('ok')
else:
    print('not found')