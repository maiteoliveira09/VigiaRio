const express = require("express");
const pool = require("../config/db");
const autenticar = require("../middlewares/auth.middleware");
const autorizar = require("../middlewares/roles.middleware");
const router = express.Router();
const ok = (res, mensaje, datos, status=200) => res.status(status).json({error:false,mensaje,datos});
const fail = (res, status, mensaje) => res.status(status).json({error:true,mensaje,detalles:[]});
router.use(autenticar);

// SECTORES
router.get("/sectores", async (req,res,next) => {
 try { const [r]=await pool.execute("SELECT * FROM sectores WHERE activo=1 ORDER BY distrito,nombre"); ok(res,"Sectores obtenidos",r); } catch(e){next(e);}
});
router.post("/sectores", autorizar("admin"), async(req,res,next)=>{
 try { const {nombre,distrito,rio,referencia,cota_m,latitud,longitud}=req.body;
 if(!nombre||!distrito||!rio||cota_m===undefined) return fail(res,422,"Completa nombre, distrito, río y cota");
 const [r]=await pool.execute("INSERT INTO sectores(nombre,distrito,rio,referencia,cota_m,latitud,longitud,activo) VALUES(?,?,?,?,?,?,?,1)",[nombre,distrito,rio,referencia||null,cota_m,latitud??null,longitud??null]);
 ok(res,"Sector creado",{id:r.insertId},201);
 }catch(e){next(e);}
});
router.put("/sectores/:id", autorizar("admin"), async(req,res,next)=>{
 try { const {nombre,distrito,rio,referencia,cota_m,latitud,longitud,activo}=req.body;
 const [r]=await pool.execute("UPDATE sectores SET nombre=COALESCE(?,nombre),distrito=COALESCE(?,distrito),rio=COALESCE(?,rio),referencia=COALESCE(?,referencia),cota_m=COALESCE(?,cota_m),latitud=COALESCE(?,latitud),longitud=COALESCE(?,longitud),activo=COALESCE(?,activo) WHERE id=?",[nombre??null,distrito??null,rio??null,referencia??null,cota_m??null,latitud??null,longitud??null,activo??null,req.params.id]);
 if(!r.affectedRows)return fail(res,404,"Sector no encontrado"); ok(res,"Sector actualizado",null);
 }catch(e){next(e);}
});
router.delete("/sectores/:id", autorizar("admin"), async(req,res,next)=>{
 try {const [r]=await pool.execute("UPDATE sectores SET activo=0 WHERE id=?",[req.params.id]); if(!r.affectedRows)return fail(res,404,"Sector no encontrado"); ok(res,"Sector desactivado",null);}catch(e){next(e);}
});

// LECTURAS: inserción y alertas dentro de una sola transacción.
router.post("/lecturas", autorizar("brigadista","admin"), async(req,res,next)=>{
 const {rio,nivel_m}=req.body;
 if(!["Amazonas","Itaya","Nanay"].includes(rio)||!Number.isFinite(Number(nivel_m))) return fail(res,422,"Río o nivel inválido");
 let conn;
 try {
  conn=await pool.getConnection(); await conn.beginTransaction();
  const [lectura]=await conn.execute("INSERT INTO lecturas_nivel(rio,nivel_m,registrado_por) VALUES(?,?,?)",[rio,Number(nivel_m),req.usuario.id]);
  const [sectores]=await conn.execute("SELECT id,cota_m,nombre FROM sectores WHERE rio=? AND activo=1",[rio]);
  for(const s of sectores){
   const diferencia=Number(nivel_m)-Number(s.cota_m);
   await conn.execute("UPDATE alertas SET activa=0 WHERE sector_id=? AND activa=1",[s.id]);
   let nivel=null;
   if(diferencia>=0)nivel="roja"; else if(diferencia>=-0.50)nivel="naranja"; else if(diferencia>=-1.00)nivel="amarilla";
   if(nivel) await conn.execute("INSERT INTO alertas(sector_id,lectura_id,nivel,mensaje,activa) VALUES(?,?,?,?,1)",[s.id,lectura.insertId,nivel,`Nivel del río ${rio}: diferencia ${diferencia.toFixed(2)} m respecto a la cota del sector ${s.nombre}`]);
  }
  await conn.commit(); ok(res,"Lectura registrada y alertas actualizadas",{lectura_id:lectura.insertId,sectores_evaluados:sectores.length},201);
 }catch(e){if(conn)await conn.rollback();next(e);}finally{if(conn)conn.release();}
});
router.get("/lecturas", async(req,res,next)=>{
 try {const {rio,desde,hasta}=req.query;let sql="SELECT l.*,u.nombre AS registrado_por_nombre FROM lecturas_nivel l LEFT JOIN usuarios u ON u.id=l.registrado_por WHERE 1=1";const p=[];
 if(rio){sql+=" AND l.rio=?";p.push(rio);} if(desde){sql+=" AND l.fecha_hora>=?";p.push(desde);} if(hasta){sql+=" AND l.fecha_hora<=?";p.push(hasta);}
 sql+=" ORDER BY l.fecha_hora DESC LIMIT 200";const [r]=await pool.execute(sql,p);ok(res,"Lecturas obtenidas",r);
 }catch(e){next(e);}
});
router.get("/alertas", async(req,res,next)=>{
 try {const activa=req.query.activa==="false"?0:1;const [r]=await pool.execute("SELECT a.*,s.nombre AS sector,s.distrito,s.rio,l.nivel_m,l.fecha_hora FROM alertas a JOIN sectores s ON s.id=a.sector_id JOIN lecturas_nivel l ON l.id=a.lectura_id WHERE a.activa=? ORDER BY FIELD(a.nivel,'roja','naranja','amarilla'),a.creada_en DESC",[activa]);ok(res,"Alertas obtenidas",r);}catch(e){next(e);}
});

// REPORTES
router.post("/reportes", autorizar("vecino"), async(req,res,next)=>{
 try {const {sector_id,tipo,descripcion,direccion,foto_url}=req.body;
 if(!sector_id||!tipo||!descripcion)return fail(res,422,"Sector, tipo y descripción son obligatorios");
 const [r]=await pool.execute("INSERT INTO reportes(vecino_id,sector_id,tipo,descripcion,direccion,foto_url,estado) VALUES(?,?,?,?,?,?,'pendiente')",[req.usuario.id,sector_id,tipo,descripcion,direccion||null,foto_url||null]);
 ok(res,"Reporte creado",{id:r.insertId},201);
 }catch(e){next(e);}
});
router.get("/reportes", async(req,res,next)=>{
 try {let sql="SELECT r.*,s.nombre AS sector,s.distrito,u.nombre AS vecino FROM reportes r JOIN sectores s ON s.id=r.sector_id JOIN usuarios u ON u.id=r.vecino_id WHERE 1=1";const p=[];
 if(req.usuario.rol==="vecino"){sql+=" AND r.vecino_id=?";p.push(req.usuario.id);}
 if(req.query.estado){sql+=" AND r.estado=?";p.push(req.query.estado);}
 if(req.query.tipo){sql+=" AND r.tipo=?";p.push(req.query.tipo);}
 if(req.query.sector){sql+=" AND r.sector_id=?";p.push(req.query.sector);}
 const page=Math.max(1,Number(req.query.page)||1),limit=Math.min(100,Math.max(1,Number(req.query.limit)||10));
 sql+=" ORDER BY r.creado_en DESC LIMIT ? OFFSET ?";p.push(limit,(page-1)*limit);
 const [r]=await pool.execute(sql,p);ok(res,"Reportes obtenidos",{items:r,page,limit});
 }catch(e){next(e);}
});
router.patch("/reportes/:id/estado", autorizar("brigadista","admin"), async(req,res,next)=>{
 const {estado,accion}=req.body;const transiciones={pendiente:"en_atencion",en_atencion:"atendido"};
 if(transiciones[estado]===undefined && !["en_atencion","atendido"].includes(estado))return fail(res,422,"Estado inválido");
 let c;
 try{
  c=await pool.getConnection();await c.beginTransaction();
  const [rows]=await c.execute("SELECT estado FROM reportes WHERE id=? FOR UPDATE",[req.params.id]);
  if(!rows.length){await c.rollback();return fail(res,404,"Reporte no encontrado");}
  if(transiciones[rows[0].estado]!==estado){await c.rollback();return fail(res,422,"Transición no permitida. Solo pendiente → en_atencion → atendido");}
  await c.execute("UPDATE reportes SET estado=?,actualizado_en=NOW() WHERE id=?",[estado,req.params.id]);
  await c.execute("INSERT INTO atenciones(reporte_id,brigadista_id,accion) VALUES(?,?,?)",[req.params.id,req.usuario.id,accion||`Cambio de estado a ${estado}`]);
  await c.commit();ok(res,"Estado actualizado y atención registrada",null);
 }catch(e){if(c)await c.rollback();next(e);}finally{if(c)c.release();}
});
router.get("/reportes/:id/atenciones", async(req,res,next)=>{
 try {const [r]=await pool.execute("SELECT a.*,u.nombre AS brigadista FROM atenciones a JOIN usuarios u ON u.id=a.brigadista_id JOIN reportes rp ON rp.id=a.reporte_id WHERE a.reporte_id=? AND (?<>'vecino' OR rp.vecino_id=?) ORDER BY a.fecha_hora",[req.params.id,req.usuario.rol,req.usuario.id]);ok(res,"Historial de atenciones",r);}catch(e){next(e);}
});

// ESTADÍSTICAS y usuarios
router.get("/estadisticas", autorizar("admin"), async(req,res,next)=>{
 try{
  const [[resumen]]=await pool.execute("SELECT COUNT(*) AS total_reportes,SUM(estado='pendiente') AS pendientes,SUM(estado='atendido') AS atendidos_hoy FROM reportes");
  const [sectores]=await pool.execute("SELECT * FROM v_resumen_sector ORDER BY pendientes DESC");
  const [promedios]=await pool.execute("SELECT * FROM v_promedio_atencion_tipo");
  const [lecturas]=await pool.execute("SELECT rio,nivel_m,fecha_hora FROM lecturas_nivel ORDER BY fecha_hora DESC LIMIT 15");
  const [tipos]=await pool.execute("SELECT tipo,estado,COUNT(*) AS total FROM reportes GROUP BY tipo,estado");
  const [alertas]=await pool.execute("SELECT nivel,COUNT(*) AS total FROM alertas WHERE activa=1 GROUP BY nivel");
  ok(res,"Estadísticas obtenidas",{resumen,sectores,promedios,ultimas_lecturas:lecturas.reverse(),reportes_por_tipo_estado:tipos,alertas});
 }catch(e){next(e);}
});
router.get("/usuarios", autorizar("admin"), async(req,res,next)=>{
 try{const [r]=await pool.execute("SELECT id,nombre,email,rol,activo,creado_en FROM usuarios ORDER BY id");ok(res,"Usuarios obtenidos",r);}catch(e){next(e);}
});
router.patch("/usuarios/:id", autorizar("admin"), async(req,res,next)=>{
 try{const {rol,activo}=req.body;if(rol&&!["admin","brigadista","vecino"].includes(rol))return fail(res,422,"Rol inválido");
 const [r]=await pool.execute("UPDATE usuarios SET rol=COALESCE(?,rol),activo=COALESCE(?,activo) WHERE id=?",[rol??null,activo??null,req.params.id]);
 if(!r.affectedRows)return fail(res,404,"Usuario no encontrado");ok(res,"Usuario actualizado",null);
 }catch(e){next(e);}
});
module.exports=router;
