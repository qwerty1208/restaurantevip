"""API de pedidos reales: precios validados en PostgreSQL, transacciones y permisos."""
import asyncio
from typing import Any, Dict, List
from fastapi import APIRouter, Depends, HTTPException, Request, WebSocket, WebSocketDisconnect, WebSocket, WebSocketDisconnect
from pydantic import BaseModel, Field
from backend.core.plantillas import renderizar
from backend.controladores.dependencias import cliente_actual, exigir_seccion
from backend.db.conexion import consultar_uno, consultar, ejecutar, transaccion

router=APIRouter(prefix='/api/pedidos',tags=['Pedidos'])

class CocinaSockets:
 def __init__(self): self.conexiones=[]
 async def conectar(self, ws): await ws.accept(); self.conexiones.append(ws)
 def desconectar(self, ws):
  if ws in self.conexiones: self.conexiones.remove(ws)
 async def emitir(self, evento):
  for ws in list(self.conexiones):
   try: await ws.send_json(evento)
   except Exception: self.desconectar(ws)

cocina_sockets=CocinaSockets()
# Clientes conectados al canal de cocina; mensajes ligeros para sincronizar estado.
_conexiones_cocina=set()
async def _broadcast(evento):
 for ws in list(_conexiones_cocina):
  try: await ws.send_json(evento)
  except Exception: _conexiones_cocina.discard(ws)

class Item(BaseModel):
 id_platillo:int
 cantidad:int=Field(ge=1,le=50)
class PedidoIn(BaseModel):
 items:List[Item]=Field(min_length=1,max_length=40)
 notas:str=Field(default='',max_length=500)
 codigo_mesa:str|None=Field(default=None,max_length=64)

@router.post('',status_code=201)
async def crear(datos:PedidoIn, cliente:Dict[str,Any]=Depends(cliente_actual)):
 with transaccion():
  precios=[]; total=0
  for item in datos.items:
   plat=consultar_uno('SELECT id_platillo,nombre_platillo,precio FROM platillos WHERE id_platillo=%s AND disponible=TRUE',(item.id_platillo,))
   if not plat: raise HTTPException(400,'Uno de los platillos ya no está disponible.')
   subtotal=round(float(plat['precio'])*item.cantidad,2); total+=subtotal
   precios.append((plat,item.cantidad,subtotal))
  puntos=int(total//10) # 1 punto por cada $10 MXN
  mesa=None
  if datos.codigo_mesa:
   mesa=consultar_uno("SELECT id_mesa FROM mesas WHERE codigo_qr=%s AND activa=TRUE",(datos.codigo_mesa,))
   if not mesa: raise HTTPException(400,'La mesa del código QR ya no está disponible.')
  pedido=consultar_uno('INSERT INTO pedidos(id_cliente,total,puntos_otorgados,notas,id_mesa) VALUES(%s,%s,%s,%s,%s) RETURNING id_pedido,estado,total,fecha_creacion,id_mesa',(cliente['id_cliente'],total,puntos,datos.notas.strip(),mesa['id_mesa'] if mesa else None))
  if mesa: ejecutar("UPDATE mesas SET estado='ocupada' WHERE id_mesa=%s",(mesa['id_mesa'],))
  for plat,cantidad,subtotal in precios:
   ejecutar('INSERT INTO detalle_pedido(id_pedido,id_platillo,nombre_snapshot,precio_unitario,cantidad,subtotal) VALUES(%s,%s,%s,%s,%s,%s)',(pedido['id_pedido'],plat['id_platillo'],plat['nombre_platillo'],plat['precio'],cantidad,subtotal))
  ejecutar('UPDATE clientes SET puntos=puntos+%s,total_compras=total_compras+%s,visitas=visitas+1 WHERE id_cliente=%s',(puntos,total,cliente['id_cliente']))
 await _broadcast({'tipo':'nuevo_pedido','pedido':dict(pedido)})
 return {**dict(pedido),'puntos':puntos,'mensaje':'Pedido registrado. Consulta tu cuenta para seguir su estado.'}

@router.get('/mis-pedidos')
def mis_pedidos(cliente:Dict[str,Any]=Depends(cliente_actual)):
 return consultar('SELECT id_pedido,estado,total,puntos_otorgados,notas,fecha_creacion FROM pedidos WHERE id_cliente=%s ORDER BY fecha_creacion DESC LIMIT 100',(cliente['id_cliente'],))
@router.get('/{id_pedido}')
def detalle(id_pedido:int,cliente:Dict[str,Any]=Depends(cliente_actual)):
 pedido=consultar_uno('SELECT * FROM pedidos WHERE id_pedido=%s AND id_cliente=%s',(id_pedido,cliente['id_cliente']))
 if not pedido: raise HTTPException(404,'Pedido no encontrado')
 pedido['items']=consultar('SELECT nombre_snapshot,precio_unitario,cantidad,subtotal FROM detalle_pedido WHERE id_pedido=%s',(id_pedido,))
 return pedido

@router.get('/panel',include_in_schema=False)
def pagina_admin(request:Request, usuario:Dict[str,Any]=Depends(exigir_seccion('inicio'))):
 return renderizar(request,'panel/pedidos.html',usuario)

@router.get('/admin/listado')
def admin_listado(_:Dict[str,Any]=Depends(exigir_seccion('inicio'))):
 return consultar('SELECT p.*,u.nombre_completo,u.correo_electronico,m.nombre AS nombre_mesa FROM pedidos p JOIN clientes c USING(id_cliente) JOIN usuarios u USING(id_usuario) LEFT JOIN mesas m USING(id_mesa) ORDER BY p.fecha_creacion DESC LIMIT 250')
@router.patch('/admin/{id_pedido}/estado')
async def admin_estado(id_pedido:int,datos:Dict[str,str],_:Dict[str,Any]=Depends(exigir_seccion('inicio'))):
 estado=datos.get('estado')
 if estado not in ('recibido','preparando','listo','entregado','cancelado'): raise HTTPException(400,'Estado inválido')
 row=consultar_uno('UPDATE pedidos SET estado=%s,fecha_actualizacion=NOW() WHERE id_pedido=%s RETURNING id_pedido,estado',(estado,id_pedido))
 if not row: raise HTTPException(404,'Pedido no encontrado')
 return row

@router.websocket('/ws/cocina')
async def ws_cocina(ws:WebSocket):
 # Validar cookie de sesión y rol del personal antes de aceptar.
 from backend.controladores.dependencias import COOKIE_SESION
 from backend.core.seguridad import leer_token
 from backend.repositorios.repositorio_usuario import RepositorioUsuario
 token=leer_token(ws.cookies.get(COOKIE_SESION))
 usuario=RepositorioUsuario().obtener_con_rol(token) if token else None
 if not usuario or not usuario.get('activo') or usuario.get('nombre_rol') not in ('admin','chef','mesero'):
  await ws.close(code=1008); return
 await ws.accept(); _conexiones_cocina.add(ws)
 try:
  while True: await ws.receive_text()
 except WebSocketDisconnect: pass
 finally: _conexiones_cocina.discard(ws)


@router.websocket('/ws/cocina')
async def websocket_cocina(ws: WebSocket):
 from backend.core.seguridad import leer_token
 from backend.core.permisos import puede
 from backend.repositorios.repositorio_usuario import RepositorioUsuario
 token=leer_token(ws.cookies.get('sesion'))
 usuario=RepositorioUsuario().obtener_con_rol(token) if token else None
 if not usuario or not usuario.get('activo') or not puede(usuario.get('nombre_rol',''),'inicio'):
  await ws.close(code=1008); return
 await cocina_sockets.conectar(ws)
 try:
  while True:
   await asyncio.sleep(8)
   await ws.send_json({'evento':'actualizar_pedidos'})
 except WebSocketDisconnect:
  cocina_sockets.desconectar(ws)
