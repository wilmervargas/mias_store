p=r"dashboard/src/components/dashboard/ModuloWhatsApp.jsx"
t=open(p,encoding="utf-8").read()
if "}, 3000);" in t:
    t=t.replace("""    const interval = setInterval(() => {
      cargarEstado(true);
    }, 3000);""",
"""    const interval = setInterval(() => {
      if (document.visibilityState === 'visible') cargarEstado(true);
    }, 20000);""")
    open(p,'w',encoding='utf-8').write(t)
    print('ok')
else:
    print('not found')