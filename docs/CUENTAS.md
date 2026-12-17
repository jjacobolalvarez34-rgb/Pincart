# Cuentas: entrar con Google o con Apple

Decisión de Jacobo (2026-12-17): la app ofrece **solo Google y Apple**; no hay correo con código. La cuenta sigue siendo opcional: sin cuenta, la lista vive en el celular.

## Lo que ya está hecho

- `web/cuenta.js` (`PincartCuenta`): `conProveedor('apple' | 'google')`, `actual()`, `salir()` y `borrar()`. Mientras no haya servicio responde `motivo: 'pronto'` y la app lo explica sin fingir un inicio de sesión.
- Pantalla `#cuenta`:
  - **Entrada:** "Continuar con Apple" (botón negro, primero) y "Continuar con Google" (botón blanco con la G de colores), como piden sus guías de marca.
  - **Sesión abierta:** inicial del nombre, nombre y correo, "Cerrar sesión" y "Borrar mi cuenta". Borrar la cuenta pide confirmación en dos pasos y dice qué se pierde; la App Store exige que se pueda hacer desde la app.
  - Enlace a "Datos y privacidad".
- Regla: la cuenta guarda nombre y correo solo para sincronizar listas. Nunca se une con los eventos de uso (`docs/DATOS.md`).

## Cómo se conecta (cuando se elija el servicio)

Recomendado: **Supabase Auth** (gratis al inicio; Google y Apple con verificación de idToken; base Postgres para las listas). Firebase Auth también sirve con el mismo esquema.

1. **En el celular (Capacitor):** un plugin de inicio de sesión nativo que funcione en Android y en iPhone, por ejemplo `@capgo/capacitor-social-login`, que trae Google y Apple en ambos. Devuelve un `idToken` y la app lo entrega a `supabase.auth.signInWithIdToken({ provider, token })`.
2. **En la web:** `supabase.auth.signInWithOAuth({ provider })` con redirección a `/app/`.
3. En `web/cuenta.js` se cambia solo el cuerpo de `conProveedor`, `salir` y `borrar`. `borrar` llama a una función del servidor que borra al usuario y sus listas.
4. Las listas se sincronizan con una tabla `listas_usuario (usuario_id, tienda_id, productos JSON, actualizada)`. Si una lista choca entre dos celulares, gana la más reciente.

## Lo que necesita a la persona (cuentas y llaves)

- **Google Cloud Console:**
  - un proyecto "Pincart";
  - la pantalla de consentimiento OAuth;
  - tres IDs de cliente: web, Android (con la huella SHA-1 de la llave de firma) e iOS.
- **Apple Developer** (99 USD al año):
  - un App ID con "Sign in with Apple";
  - un Services ID para la web;
  - una llave `.p8` de Sign in with Apple.
- **Supabase:** el proyecto, y las credenciales de Google y Apple en Authentication > Providers.
- **Política de privacidad** publicada: Google y Apple la piden para aprobar el inicio de sesión. El borrador está en `/datos/` y debe revisarlo un abogado.

Ninguna clave va al repositorio: en la web solo la llave pública de Supabase (`anon`); las demás van en el panel del servicio.
