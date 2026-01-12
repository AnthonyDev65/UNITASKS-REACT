# Política de Seguridad - UniTasks

## 🔒 Versiones Soportadas

Actualmente damos soporte de seguridad a las siguientes versiones:

| Versión | Soportada          |
| ------- | ------------------ |
| 1.0.x   | ✅ Sí             |
| < 1.0   | ❌ No             |

## 🚨 Reportar Vulnerabilidades

La seguridad de UniTasks es una prioridad. Si descubres una vulnerabilidad de seguridad, por favor sigue estos pasos:

### 📧 Contacto Privado
**NO** reportes vulnerabilidades de seguridad a través de issues públicos de GitHub.

En su lugar, envía un email a: **castilloantony676@gmail.com**

### 📋 Información a Incluir
Por favor incluye la siguiente información en tu reporte:
- Descripción detallada de la vulnerabilidad
- Pasos para reproducir el problema
- Versiones afectadas
- Impacto potencial
- Cualquier solución temporal que hayas identificado

### ⏱️ Tiempo de Respuesta
- **Confirmación**: Dentro de 48 horas
- **Evaluación inicial**: Dentro de 7 días
- **Resolución**: Dependiendo de la severidad (1-30 días)

### 🏆 Reconocimiento
Los investigadores de seguridad que reporten vulnerabilidades de manera responsable serán reconocidos en nuestro archivo de agradecimientos (a menos que prefieran permanecer anónimos).

## 🛡️ Mejores Prácticas de Seguridad

### Para Desarrolladores
- Nunca hardcodees credenciales en el código
- Usa variables de entorno para información sensible
- Mantén las dependencias actualizadas
- Valida todas las entradas del usuario
- Implementa autenticación y autorización apropiadas

### Para Usuarios
- Usa contraseñas fuertes y únicas
- Habilita autenticación de dos factores cuando esté disponible
- Mantén tu navegador actualizado
- No compartas tus credenciales
- Reporta actividad sospechosa

## 🔐 Configuración de Seguridad

### Variables de Entorno
Asegúrate de configurar correctamente:
```bash
# Nunca expongas estas claves públicamente
VITE_SUPABASE_URL=tu_url_de_supabase
VITE_SUPABASE_ANON_KEY=tu_clave_anonima_de_supabase
```

### Supabase Security
- Configura Row Level Security (RLS) en todas las tablas
- Usa políticas de seguridad apropiadas
- Revisa regularmente los logs de acceso
- Mantén actualizadas las reglas de autenticación

## 📚 Recursos de Seguridad
- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [Supabase Security Guide](https://supabase.com/docs/guides/auth/row-level-security)
- [React Security Best Practices](https://snyk.io/blog/10-react-security-best-practices/)

## 🔄 Actualizaciones de Seguridad
Las actualizaciones de seguridad se publican como:
- Releases de patch para vulnerabilidades menores
- Releases de minor/major para cambios significativos
- Avisos de seguridad en GitHub Security Advisories

---

Gracias por ayudar a mantener UniTasks seguro para todos los usuarios.