import { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route, Link, Navigate, useNavigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import RutaProtegida from "./components/RutaProtegida";
import api from "./services/api";
import {
  ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid,
  BarChart, Bar, Legend
} from "recharts";
import "./App.css";

function ErrorMsg({ children }) {
  return children ? <div className="error">{children}</div> : null;
}

function Cargando() {
  return <p className="muted">Cargando información...</p>;
}

function Badge({ estado }) {
  return <span className={`badge ${String(estado || "").toLowerCase()}`}>{estado || "Sin estado"}</span>;
}

function Panel({ titulo, children }) {
  return <section className="panel"><h2>{titulo}</h2>{children}</section>;
}

function Login() {
  const { login, token, usuario, registro } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [nombre, setNombre] = useState("");
  const [modo, setModo] = useState("login");
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);

  useEffect(() => {
    if (token) navigate("/panel");
  }, [token, navigate]);

  async function enviar(e) {
    e.preventDefault();
    setError("");
    setCargando(true);
    try {
      if (modo === "registro") {
        await registro({ nombre, email, password });
        setModo("login");
        setError("Cuenta registrada. Ahora inicia sesión.");
      } else {
        await login(email, password);
        navigate("/panel");
      }
    } catch (err) {
      setError(err.response?.data?.mensaje || err.response?.data?.message || err.message || "No se pudo iniciar sesión");
    } finally {
      setCargando(false);
    }
  }

  return (
    <main className="login-wrap">
      <div className="login-card">
        <div className="brand-mark">VR</div>
        <h1>VigíaRío Iquitos</h1>
        <p className="muted">Sistema de monitoreo y atención ante inundaciones</p>
        <form onSubmit={enviar}>
          {modo === "registro" && <label>Nombre<input required value={nombre} onChange={e=>setNombre(e.target.value)} /></label>}
          <label>Correo electrónico<input type="email" required value={email} onChange={e=>setEmail(e.target.value)} /></label>
          <label>Contraseña<input type="password" required minLength="8" value={password} onChange={e=>setPassword(e.target.value)} /></label>
          <ErrorMsg>{error}</ErrorMsg>
          <button disabled={cargando}>{cargando ? "Procesando..." : modo === "login" ? "Iniciar sesión" : "Crear cuenta"}</button>
        </form>
        <button className="link-button" onClick={()=>{setModo(modo === "login" ? "registro" : "login");setError("");}}>
          {modo === "login" ? "Crear cuenta de vecino" : "Volver al inicio de sesión"}
        </button>
      </div>
    </main>
  );
}

function Layout({ children }) {
  const { usuario, logout } = useAuth();
  return (
    <>
      <header className="topbar">
        <Link to="/panel" className="brand">🌊 VigíaRío</Link>
        <nav>
          <Link to="/panel">Panel</Link>
          {usuario?.rol === "vecino" && <Link to="/mis-reportes">Mis reportes</Link>}
          {["admin","brigadista"].includes(usuario?.rol) && <Link to="/reportes">Reportes</Link>}
          {["admin","brigadista"].includes(usuario?.rol) && <Link to="/lecturas">Lecturas</Link>}
          {usuario?.rol === "admin" && <Link to="/sectores">Sectores</Link>}
          {usuario?.rol === "admin" && <Link to="/usuarios">Usuarios</Link>}
        </nav>
        <div className="user-area">
          <span>{usuario?.nombre || usuario?.email || "Usuario"} · {usuario?.rol || "sin rol"}</span>
          <button className="small danger" onClick={logout}>Salir</button>
        </div>
      </header>
      <main className="page">{children}</main>
    </>
  );
}

function PanelInicio() {
  const { usuario } = useAuth();
  if (usuario?.rol === "vecino") return <Vecino />;
  if (usuario?.rol === "brigadista") return <Brigadista />;
  if (usuario?.rol === "admin") return <Admin />;
  return <Panel titulo="Cuenta"><p>No se identificó un rol válido en el usuario. Revisa la respuesta de /api/auth/login.</p></Panel>;
}

function Vecino() {
  const [sectores,setSectores] = useState([]);
  const [reportes,setReportes] = useState([]);
  const [sector,setSector] = useState("");
  const [tipo,setTipo] = useState("inundacion");
  const [descripcion,setDescripcion] = useState("");
  const [error,setError] = useState("");
  const [cargando,setCargando] = useState(true);

  async function cargar() {
    setCargando(true); setError("");
    try {
      const [s,r] = await Promise.all([api.get("/sectores"),api.get("/reportes")]);
      setSectores(Array.isArray(s.data) ? s.data : s.data.datos || []);
      setReportes(Array.isArray(r.data) ? r.data : r.data.datos || []);
    } catch(e) { setError(e.response?.data?.mensaje || "No se pudieron cargar tus datos"); }
    finally { setCargando(false); }
  }
  useEffect(()=>{cargar();},[]);

  async function crear(e) {
    e.preventDefault(); setError("");
    try {
      await api.post("/reportes",{sector_id:Number(sector),tipo,descripcion});
      setDescripcion(""); await cargar();
      alert("Reporte registrado correctamente");
    } catch(e) { setError(e.response?.data?.mensaje || "No se pudo registrar el reporte"); }
  }

  return <>
    <div className="page-heading"><div><span className="eyebrow">PORTAL DEL VECINO</span><h1>Reportar una incidencia</h1><p>Comunica una situación que requiere atención.</p></div></div>
    <div className="grid two">
      <Panel titulo="Nuevo reporte">
        <form onSubmit={crear}>
          <label>Tipo de incidencia<select value={tipo} onChange={e=>setTipo(e.target.value)}>
            <option value="inundacion">Inundación</option><option value="vivienda_afectada">Vivienda afectada</option><option value="agua">Necesidad de agua</option><option value="viveres">Necesidad de víveres</option><option value="evacuacion">Evacuación</option><option value="otro">Otro</option>
          </select></label>
          <label>Sector<select required value={sector} onChange={e=>setSector(e.target.value)}><option value="">Selecciona un sector</option>{sectores.map(s=><option key={s.id} value={s.id}>{s.nombre} – {s.distrito}</option>)}</select></label>
          <label>Descripción<textarea required minLength="5" value={descripcion} onChange={e=>setDescripcion(e.target.value)} /></label>
          <ErrorMsg>{error}</ErrorMsg><button>Enviar reporte</button>
        </form>
      </Panel>
      <Panel titulo="Mis reportes">
        {cargando ? <Cargando/> : reportes.length === 0 ? <p className="muted">Todavía no tienes reportes.</p> :
          <div className="table-wrap"><table><thead><tr><th>Tipo</th><th>Sector</th><th>Estado</th><th>Fecha</th></tr></thead><tbody>
            {reportes.map(r=><tr key={r.id}><td>{r.tipo}</td><td>{r.sector || r.sector_id}</td><td><Badge estado={r.estado}/></td><td>{r.creado_en ? new Date(r.creado_en).toLocaleDateString() : "—"}</td></tr>)}
          </tbody></table></div>}
      </Panel>
    </div>
  </>;
}

function Brigadista() {
  const [reportes,setReportes] = useState([]);
  const [error,setError] = useState("");
  const [estado,setEstado] = useState("pendiente");
  const [accion,setAccion] = useState("");
  const [seleccion,setSeleccion] = useState(null);
  const [filtro,setFiltro] = useState("pendiente");

  async function cargar() {
    try {
      const r = await api.get("/reportes",{params:{estado:filtro,page:1,limit:50}});
      setReportes(Array.isArray(r.data) ? r.data : r.data.datos || []);
    } catch(e) { setError(e.response?.data?.mensaje || "No se pudieron cargar los reportes"); }
  }
  useEffect(()=>{cargar();},[filtro]);

  async function atender() {
    if (!seleccion || !accion.trim()) return;
    try {
      await api.patch(`/reportes/${seleccion.id}/estado`,{estado,accion});
      setSeleccion(null);setAccion("");await cargar();
    } catch(e) { setError(e.response?.data?.mensaje || "No se pudo registrar la atención"); }
  }

  return <>
    <div className="page-heading"><div><span className="eyebrow">PORTAL DE BRIGADISTA</span><h1>Bandeja de incidencias</h1><p>Revisa los reportes y registra las acciones realizadas.</p></div></div>
    <Panel titulo="Reportes recibidos">
      <label>Filtrar por estado<select value={filtro} onChange={e=>setFiltro(e.target.value)}><option value="pendiente">Pendientes</option><option value="en_atencion">En atención</option><option value="atendido">Atendidos</option></select></label>
      <ErrorMsg>{error}</ErrorMsg>
      {reportes.length===0 ? <p className="muted">No hay reportes para este filtro.</p> :
      <div className="table-wrap"><table><thead><tr><th>Tipo</th><th>Sector</th><th>Descripción</th><th>Estado</th><th>Acción</th></tr></thead><tbody>
        {reportes.map(r=><tr key={r.id}><td>{r.tipo}</td><td>{r.sector || r.sector_id}</td><td>{r.descripcion}</td><td><Badge estado={r.estado}/></td><td><button className="small" onClick={()=>{setSeleccion(r);setEstado(r.estado==="pendiente"?"en_atencion":"atendido");}}>Atender</button></td></tr>)}
      </tbody></table></div>}
    </Panel>
    {seleccion && <Panel titulo={`Atender reporte #${seleccion.id}`}>
      <label>Nuevo estado<select value={estado} onChange={e=>setEstado(e.target.value)}><option value="en_atencion">En atención</option><option value="atendido">Atendido</option></select></label>
      <label>Acción realizada<textarea value={accion} onChange={e=>setAccion(e.target.value)} placeholder="Describe la acción realizada..." /></label>
      <button onClick={atender}>Guardar atención</button> <button className="secondary" onClick={()=>setSeleccion(null)}>Cancelar</button>
    </Panel>}
  </>;
}

function Lecturas() {
  const [rio,setRio] = useState("Amazonas");
  const [nivel,setNivel] = useState("");
  const [lecturas,setLecturas] = useState([]);
  const [error,setError] = useState("");

  async function cargar() {
    try { const r=await api.get("/lecturas");setLecturas(Array.isArray(r.data)?r.data:[]); }
    catch(e) { setError(e.response?.data?.mensaje || "Error al cargar lecturas"); }
  }
  useEffect(()=>{cargar();},[]);

  async function guardar(e) {
    e.preventDefault();setError("");
    try { await api.post("/lecturas",{rio,nivel_m:Number(nivel)});setNivel("");await cargar();alert("Lectura registrada y alertas evaluadas"); }
    catch(e) { setError(e.response?.data?.mensaje || "No se pudo registrar la lectura"); }
  }

  return <>
    <div className="page-heading"><div><span className="eyebrow">MONITOREO</span><h1>Lecturas del nivel del río</h1></div></div>
    <Panel titulo="Registrar lectura">
      <form className="form-row" onSubmit={guardar}>
        <label>Río<select value={rio} onChange={e=>setRio(e.target.value)}><option>Amazonas</option><option>Itaya</option><option>Nanay</option></select></label>
        <label>Nivel (metros)<input type="number" step="0.01" min="0" required value={nivel} onChange={e=>setNivel(e.target.value)}/></label>
        <button>Registrar lectura</button>
      </form><ErrorMsg>{error}</ErrorMsg>
    </Panel>
    <Panel titulo="Historial de lecturas">
      <div className="table-wrap"><table><thead><tr><th>Río</th><th>Nivel</th><th>Fecha</th></tr></thead><tbody>
        {lecturas.map(l=><tr key={l.id}><td>{l.rio}</td><td>{l.nivel_m} m</td><td>{l.fecha_hora ? new Date(l.fecha_hora).toLocaleString() : "—"}</td></tr>)}
      </tbody></table></div>
    </Panel>
  </>;
}

function Admin() {
  const [data,setData] = useState(null);
  const [alertas,setAlertas] = useState([]);
  const [error,setError] = useState("");

  async function cargar() {
    try {
      const [e,a]=await Promise.all([api.get("/estadisticas"),api.get("/alertas",{params:{activa:true}})]);
      setData(e.data);setAlertas(Array.isArray(a.data)?a.data:[]);
    } catch(e) { setError(e.response?.data?.mensaje || "No se pudieron cargar las estadísticas"); }
  }
  useEffect(()=>{cargar();},[]);

  const resumen=data?.resumen || {};
  const lecturas=(data?.lecturas || []).slice().reverse();
  const tipos=(data?.reportes_por_tipo_estado || []).map(x=>({...x,total:Number(x.total)}));
  const sectores=data?.sectores || [];

  return <>
    <div className="page-heading"><div><span className="eyebrow">COORDINACIÓN</span><h1>Panel administrativo</h1><p>Resumen operativo de VigíaRío Iquitos.</p></div><button className="secondary" onClick={cargar}>Actualizar</button></div>
    <ErrorMsg>{error}</ErrorMsg>
    <div className="stats">
      <div className="stat"><span>Alertas activas</span><strong>{resumen.alertas_activas ?? alertas.length}</strong></div>
      <div className="stat"><span>Reportes pendientes</span><strong>{resumen.pendientes ?? 0}</strong></div>
      <div className="stat"><span>En atención</span><strong>{resumen.en_atencion ?? 0}</strong></div>
      <div className="stat"><span>Atendidos hoy</span><strong>{resumen.reportes_hoy ?? 0}</strong></div>
    </div>
    <div className="grid two">
      <Panel titulo="Niveles recientes de los ríos">
        <div className="chart"><ResponsiveContainer width="100%" height="100%"><LineChart data={lecturas}><CartesianGrid strokeDasharray="3 3"/><XAxis dataKey="rio"/><YAxis/><Tooltip/><Legend/><Line type="monotone" dataKey="nivel_m" name="Nivel (m)" stroke="#0786a5" strokeWidth={3}/></LineChart></ResponsiveContainer></div>
      </Panel>
      <Panel titulo="Reportes por tipo y estado">
        <div className="chart"><ResponsiveContainer width="100%" height="100%"><BarChart data={tipos}><CartesianGrid strokeDasharray="3 3"/><XAxis dataKey="tipo"/><YAxis allowDecimals={false}/><Tooltip/><Bar dataKey="total" name="Reportes" fill="#1689a7"/></BarChart></ResponsiveContainer></div>
      </Panel>
    </div>
    <Panel titulo="Resumen por sector">
      <div className="table-wrap"><table><thead><tr><th>Sector</th><th>Distrito</th><th>Río</th><th>Reportes</th><th>Pendientes</th></tr></thead><tbody>
        {sectores.slice().sort((a,b)=>Number(b.pendientes)-Number(a.pendientes)).map(s=><tr key={s.id}><td>{s.nombre}</td><td>{s.distrito}</td><td>{s.rio}</td><td>{s.total_reportes}</td><td>{s.pendientes}</td></tr>)}
      </tbody></table></div>
    </Panel>
    <Panel titulo="Alertas activas">
      {alertas.length===0 ? <p className="muted">No hay alertas activas registradas.</p> : alertas.map(a=><div className="alert-row" key={a.id}><Badge estado={a.nivel}/><strong>{a.sector}</strong><span>{a.mensaje}</span></div>)}
    </Panel>
  </>;
}

function Sectores() {
  const [rows,setRows]=useState([]);
  const [form,setForm]=useState({nombre:"",distrito:"",rio:"Amazonas",cota_m:""});
  const [error,setError]=useState("");
  async function cargar(){try{const r=await api.get("/sectores");setRows(Array.isArray(r.data)?r.data:[]);}catch(e){setError(e.response?.data?.mensaje||"Error al cargar sectores");}}
  useEffect(()=>{cargar();},[]);
  async function crear(e){e.preventDefault();try{await api.post("/sectores",{...form,cota_m:Number(form.cota_m)});setForm({nombre:"",distrito:"",rio:"Amazonas",cota_m:""});cargar();}catch(e){setError(e.response?.data?.mensaje||"No se pudo crear el sector");}}
  async function desactivar(id){if(!confirm("¿Desactivar este sector?"))return;try{await api.delete(`/sectores/${id}`);cargar();}catch(e){setError(e.response?.data?.mensaje||"No se pudo desactivar");}}
  return <>
    <div className="page-heading"><div><span className="eyebrow">ADMINISTRACIÓN</span><h1>Gestión de sectores</h1></div></div>
    <Panel titulo="Registrar sector"><form className="form-row" onSubmit={crear}>
      <label>Nombre<input required value={form.nombre} onChange={e=>setForm({...form,nombre:e.target.value})}/></label>
      <label>Distrito<input required value={form.distrito} onChange={e=>setForm({...form,distrito:e.target.value})}/></label>
      <label>Río<select value={form.rio} onChange={e=>setForm({...form,rio:e.target.value})}><option>Amazonas</option><option>Itaya</option><option>Nanay</option></select></label>
      <label>Cota (m)<input required type="number" step="0.01" value={form.cota_m} onChange={e=>setForm({...form,cota_m:e.target.value})}/></label>
      <button>Guardar sector</button>
    </form><ErrorMsg>{error}</ErrorMsg></Panel>
    <Panel titulo="Sectores registrados"><div className="table-wrap"><table><thead><tr><th>Nombre</th><th>Distrito</th><th>Río</th><th>Cota</th><th>Acción</th></tr></thead><tbody>
      {rows.map(s=><tr key={s.id}><td>{s.nombre}</td><td>{s.distrito}</td><td>{s.rio}</td><td>{s.cota_m}</td><td><button className="small danger" onClick={()=>desactivar(s.id)}>Desactivar</button></td></tr>)}
    </tbody></table></div></Panel>
  </>;
}

function Usuarios() {
  const [rows,setRows]=useState([]);
  const [error,setError]=useState("");
  async function cargar(){try{const r=await api.get("/usuarios");setRows(Array.isArray(r.data)?r.data:[]);}catch(e){setError(e.response?.data?.mensaje||"No se pudieron cargar usuarios");}}
  useEffect(()=>{cargar();},[]);
  async function actualizar(id,cambios){try{await api.patch(`/usuarios/${id}`,cambios);cargar();}catch(e){setError(e.response?.data?.mensaje||"No se pudo actualizar el usuario");}}
  return <>
    <div className="page-heading"><div><span className="eyebrow">ADMINISTRACIÓN</span><h1>Usuarios y roles</h1></div></div>
    <Panel titulo="Usuarios registrados"><ErrorMsg>{error}</ErrorMsg><div className="table-wrap"><table><thead><tr><th>Nombre</th><th>Correo</th><th>Rol</th><th>Activo</th></tr></thead><tbody>
      {rows.map(u=><tr key={u.id}><td>{u.nombre}</td><td>{u.email}</td><td><select value={u.rol} onChange={e=>actualizar(u.id,{rol:e.target.value})}><option value="admin">Administrador</option><option value="brigadista">Brigadista</option><option value="vecino">Vecino</option></select></td><td><input type="checkbox" checked={!!u.activo} onChange={e=>actualizar(u.id,{activo:e.target.checked})}/></td></tr>)}
    </tbody></table></div></Panel>
  </>;
}

function MisReportes() { return <Vecino />; }

function AppRoutes() {
  const { token } = useAuth();
  return <Routes>
    <Route path="/" element={token ? <Navigate to="/panel"/> : <Login/>}/>
    <Route path="/panel" element={<RutaProtegida><Layout><PanelInicio/></Layout></RutaProtegida>}/>
    <Route path="/mis-reportes" element={<RutaProtegida roles={["vecino"]}><Layout><MisReportes/></Layout></RutaProtegida>}/>
    <Route path="/reportes" element={<RutaProtegida roles={["admin","brigadista"]}><Layout><Brigadista/></Layout></RutaProtegida>}/>
    <Route path="/lecturas" element={<RutaProtegida roles={["admin","brigadista"]}><Layout><Lecturas/></Layout></RutaProtegida>}/>
    <Route path="/sectores" element={<RutaProtegida roles={["admin"]}><Layout><Sectores/></Layout></RutaProtegida>}/>
    <Route path="/usuarios" element={<RutaProtegida roles={["admin"]}><Layout><Usuarios/></Layout></RutaProtegida>}/>
    <Route path="*" element={<Navigate to="/panel"/>}/>
  </Routes>;
}

export default function App() {
  return <BrowserRouter><AuthProvider><AppRoutes/></AuthProvider></BrowserRouter>;
}
