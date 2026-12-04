from fastapi import APIRouter, Depends, Request
from backend.controladores.dependencias import exigir_seccion
from backend.core.plantillas import renderizar
from backend.db.conexion import consultar
router=APIRouter(tags=['Mesas'])
@router.get('/panel/mesas',include_in_schema=False)
def pagina_mesas(request:Request, usuario=Depends(exigir_seccion('mesas'))):
 mesas=consultar('SELECT id_mesa,nombre,capacidad,estado,codigo_qr FROM mesas WHERE activa=TRUE ORDER BY id_mesa')
 return renderizar(request,'panel/mesas.html',usuario,mesas=mesas)
