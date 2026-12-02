"""Autenticación WebAuthn (Passkeys; Face ID/Windows Hello es gestionado por el dispositivo)."""
import base64, json, os, secrets
from datetime import timedelta
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Request
from fastapi.responses import JSONResponse
from pydantic import BaseModel
from webauthn import (generate_registration_options, verify_registration_response,
    generate_authentication_options, verify_authentication_response)
from webauthn.helpers import options_to_json
from webauthn.helpers.structs import (AuthenticatorSelectionCriteria, ResidentKeyRequirement,
    UserVerificationRequirement)
from backend.core import config
from backend.controladores.dependencias import usuario_actual, iniciar_sesion
from backend.db.conexion import consultar, consultar_uno, ejecutar
from backend.repositorios.repositorio_usuario import RepositorioUsuario

router=APIRouter(prefix="/api/passkeys", tags=["Passkeys"])
usuarios=RepositorioUsuario()
RP_ID=os.getenv("WEBAUTHN_RP_ID", "127.0.0.1")
RP_NAME=os.getenv("WEBAUTHN_RP_NAME", "Restaurante Élite")
ORIGIN=os.getenv("WEBAUTHN_ORIGIN", "http://127.0.0.1:8000")

class Payload(BaseModel):
    correo: Optional[str]=None
    credential: dict

class LoginStart(BaseModel):
    correo: str

class RegisterFinish(BaseModel):
    credential: dict
    nombre_dispositivo: Optional[str]="Este dispositivo"

class LoginFinish(BaseModel):
    correo: str
    credential: dict

def _key(): return secrets.token_urlsafe(32)
def _guardar_challenge(key, challenge, email=None, uid=None):
    ejecutar("DELETE FROM passkey_challenges WHERE fecha_creacion < CURRENT_TIMESTAMP - INTERVAL '10 minutes'")
    ejecutar("INSERT INTO passkey_challenges(challenge_key,challenge,email,id_usuario) VALUES(%s,%s,%s,%s) ON CONFLICT(challenge_key) DO UPDATE SET challenge=EXCLUDED.challenge,email=EXCLUDED.email,id_usuario=EXCLUDED.id_usuario,fecha_creacion=CURRENT_TIMESTAMP",(key,challenge,email,uid))
def _obtener_challenge(key):
    row=consultar_uno("SELECT * FROM passkey_challenges WHERE challenge_key=%s AND fecha_creacion > CURRENT_TIMESTAMP - INTERVAL '5 minutes'",(key,))
    return row
def _consumir(key): ejecutar("DELETE FROM passkey_challenges WHERE challenge_key=%s",(key,))
def _b64(b): return base64.urlsafe_b64encode(b).rstrip(b'=').decode()

@router.post('/registro/opciones')
def registration_options(usuario=Depends(usuario_actual)):
    if not usuario: raise HTTPException(401,"Inicia sesión antes de registrar una Passkey.")
    existing=consultar("SELECT credential_id FROM passkeys WHERE id_usuario=%s",(usuario['id_usuario'],))
    opts=generate_registration_options(rp_id=RP_ID,rp_name=RP_NAME,user_id=str(usuario['id_usuario']).encode(),user_name=usuario['correo_electronico'],user_display_name=usuario['nombre_completo'],exclude_credentials=[__import__('webauthn.helpers.structs',fromlist=['PublicKeyCredentialDescriptor']).PublicKeyCredentialDescriptor(id=base64.urlsafe_b64decode(x+'==')) for x in [r['credential_id'] for r in existing]], authenticator_selection=AuthenticatorSelectionCriteria(resident_key=ResidentKeyRequirement.PREFERRED,user_verification=UserVerificationRequirement.REQUIRED))
    key=_key(); _guardar_challenge(key,_b64(opts.challenge),uid=usuario['id_usuario'])
    return JSONResponse({"options":json.loads(options_to_json(opts)),"key":key})

@router.post('/registro/verificar')
def registration_verify(data:RegisterFinish, request:Request, usuario=Depends(usuario_actual)):
    if not usuario: raise HTTPException(401)
    key=request.headers.get('X-Passkey-Challenge'); row=_obtener_challenge(key) if key else None
    if not row or row['id_usuario']!=usuario['id_usuario']: raise HTTPException(400,"Solicitud vencida; inténtalo de nuevo.")
    try:
        verification=verify_registration_response(response=data.credential,expected_challenge=base64.urlsafe_b64decode(row['challenge']+'=='),expected_rp_id=RP_ID,expected_origin=ORIGIN,require_user_verification=True)
    except Exception as e: _consumir(key); raise HTTPException(400,"No se pudo verificar el dispositivo.") from e
    ejecutar("INSERT INTO passkeys(id_usuario,credential_id,public_key,sign_count,transports,nombre_dispositivo) VALUES(%s,%s,%s,%s,%s,%s)",(usuario['id_usuario'],_b64(verification.credential_id),verification.credential_public_key,verification.sign_count,','.join(data.credential.get('response',{}).get('transports',[])),(data.nombre_dispositivo or 'Este dispositivo')[:100]))
    _consumir(key)
    return {"ok":True,"mensaje":"Passkey registrada correctamente."}

@router.post('/login/opciones')
def login_options(data:LoginStart):
    user=usuarios.obtener_por_correo(data.correo.strip().lower())
    # No revela si la cuenta existe. Opciones genéricas para evitar enumeración.
    credentials=consultar("SELECT credential_id FROM passkeys WHERE id_usuario=%s",(user['id_usuario'],)) if user and user['activo'] else []
    from webauthn.helpers.structs import PublicKeyCredentialDescriptor
    opts=generate_authentication_options(rp_id=RP_ID,allow_credentials=[PublicKeyCredentialDescriptor(id=base64.urlsafe_b64decode(r['credential_id']+'==')) for r in credentials],user_verification=UserVerificationRequirement.REQUIRED)
    key=_key(); _guardar_challenge(key,_b64(opts.challenge),email=data.correo.strip().lower())
    return JSONResponse({"options":json.loads(options_to_json(opts)),"key":key,"disponible":bool(credentials)})

@router.post('/login/verificar')
def login_verify(data:LoginFinish, request:Request):
    key=request.headers.get('X-Passkey-Challenge'); row=_obtener_challenge(key) if key else None
    email=data.correo.strip().lower()
    if not row or row['email']!=email: raise HTTPException(400,"Solicitud vencida; inténtalo de nuevo.")
    user=usuarios.obtener_por_correo(email)
    if not user or not user['activo']: _consumir(key); raise HTTPException(401,"No se pudo iniciar sesión.")
    cid=data.credential.get('id') or data.credential.get('rawId')
    cred=consultar_uno("SELECT * FROM passkeys WHERE id_usuario=%s AND credential_id=%s",(user['id_usuario'],cid))
    if not cred: _consumir(key); raise HTTPException(401,"Credencial no reconocida.")
    try:
        verification=verify_authentication_response(response=data.credential,expected_challenge=base64.urlsafe_b64decode(row['challenge']+'=='),expected_rp_id=RP_ID,expected_origin=ORIGIN,credential_public_key=bytes(cred['public_key']),credential_current_sign_count=cred['sign_count'],require_user_verification=True)
    except Exception as e: _consumir(key); raise HTTPException(401,"No se pudo verificar la Passkey.") from e
    ejecutar("UPDATE passkeys SET sign_count=%s WHERE id_passkey=%s",(verification.new_sign_count,cred['id_passkey']))
    _consumir(key)
    from fastapi.responses import RedirectResponse
    destino='/mi-cuenta' if user['nombre_rol']=='cliente' else '/panel'
    response=RedirectResponse(destino,status_code=303); iniciar_sesion(response,user['id_usuario']); return response
