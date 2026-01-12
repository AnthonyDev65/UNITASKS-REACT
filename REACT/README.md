# UniTasks - Plataforma Social Universitaria

UniTasks es una plataforma social diseñada específicamente para estudiantes universitarios, que permite crear grupos de estudio, compartir publicaciones, organizar eventos y conectar con compañeros de clase.

## 🚀 Características Principales

### 📱 Red Social Universitaria
- **Feed de Publicaciones**: Comparte pensamientos, preguntas y contenido académico
- **Sistema de Grupos**: Crea y únete a grupos de estudio por materias
- **Eventos**: Organiza y participa en eventos académicos y sociales
- **Comentarios y Likes**: Interactúa con las publicaciones de tus compañeros

### 👥 Sistema Social
- **Amigos y Seguidores**: Conecta con otros estudiantes
- **Notificaciones en Tiempo Real**: Recibe notificaciones instantáneas de interacciones
- **Perfiles de Usuario**: Personaliza tu perfil académico
- **Posts Guardados**: Guarda publicaciones importantes para revisar después

### 🎯 Funcionalidades Avanzadas
- **Interfaz Responsive**: Optimizada para móvil y escritorio
- **Modo Oscuro/Claro**: Cambia entre temas según tu preferencia
- **Sonidos de Notificación**: Alertas sonoras personalizables
- **Búsqueda de Usuarios**: Encuentra y conecta con compañeros

## 🛠️ Tecnologías Utilizadas

### Frontend
- **React 18** - Biblioteca de interfaz de usuario
- **TypeScript** - Tipado estático para JavaScript
- **Vite** - Herramienta de construcción rápida
- **React Router** - Navegación del lado del cliente
- **Zustand** - Gestión de estado global
- **React Hot Toast** - Notificaciones elegantes
- **Remix Icons** - Iconografía moderna

### Backend & Base de Datos
- **Supabase** - Backend como servicio
- **PostgreSQL** - Base de datos relacional
- **Supabase Realtime** - Actualizaciones en tiempo real
- **Row Level Security** - Seguridad a nivel de fila

### Estilos
- **CSS Custom Properties** - Variables CSS nativas
- **Responsive Design** - Diseño adaptativo
- **CSS Grid & Flexbox** - Layouts modernos

## 📋 Requisitos Previos

- Node.js 18+ 
- npm o yarn
- Cuenta de Supabase

## 🚀 Instalación y Configuración

### 1. Clonar el Repositorio
```bash
git clone https://github.com/AnthonyDev65/UNITASKS-REACT.git
cd UNITASKS-REACT
```

### 2. Instalar Dependencias
```bash
npm install
```

### 3. Configurar Variables de Entorno
```bash
# Copiar el archivo de ejemplo
cp .env.example .env

# Editar .env con tus credenciales de Supabase
VITE_SUPABASE_URL=tu_url_de_supabase
VITE_SUPABASE_ANON_KEY=tu_clave_anonima_de_supabase
```

### 4. Configurar Base de Datos
Ejecuta los siguientes scripts SQL en tu proyecto de Supabase:

1. **Schema Principal**: `supabase_schema.sql`
2. **Sistema de Amigos**: `friends_system_update.sql`
3. **Corrección de Notificaciones**: `fix_notifications_constraint.sql`

### 5. Ejecutar en Desarrollo
```bash
npm run dev
```

La aplicación estará disponible en `http://localhost:5173`

## 📊 Estructura de la Base de Datos

### Tablas Principales
- **profiles** - Perfiles de usuario
- **groups** - Grupos de estudio
- **posts** - Publicaciones
- **comments** - Comentarios
- **likes** - Likes en publicaciones
- **events** - Eventos académicos
- **notifications** - Notificaciones del sistema

### Sistema Social
- **follows** - Relaciones de seguimiento
- **followers** - Seguidores
- **friends** - Amistades (seguimiento mutuo)
- **saved_items** - Publicaciones guardadas

## 🏗️ Estructura del Proyecto

```
src/
├── components/          # Componentes reutilizables
│   ├── Auth/           # Componentes de autenticación
│   ├── Common/         # Componentes comunes (Header, Nav)
│   ├── Posts/          # Componentes de publicaciones
│   └── Social/         # Componentes sociales
├── hooks/              # Custom hooks
├── pages/              # Páginas de la aplicación
├── services/           # Servicios (Supabase)
├── store/              # Estado global (Zustand)
├── styles/             # Estilos CSS
└── types/              # Definiciones de TypeScript
```

## 🎨 Características de UI/UX

### Diseño Responsive
- **Mobile First**: Optimizado para dispositivos móviles
- **Bento Grid Layout**: Diseño moderno tipo dashboard
- **Navigation**: Navegación intuitiva con sidebar y bottom nav

### Temas
- **Modo Claro/Oscuro**: Cambio automático según preferencias del sistema
- **Variables CSS**: Fácil personalización de colores y estilos
- **Animaciones Suaves**: Transiciones y micro-interacciones

## 🔧 Scripts Disponibles

```bash
# Desarrollo
npm run dev

# Construcción para producción
npm run build

# Vista previa de producción
npm run preview

# Linting
npm run lint

# Verificación de tipos
npm run type-check
```

## 🚀 Despliegue

### Vercel (Recomendado)
1. Conecta tu repositorio a Vercel
2. Configura las variables de entorno
3. Despliega automáticamente

### Netlify
1. Conecta tu repositorio a Netlify
2. Configura las variables de entorno
3. Comando de build: `npm run build`
4. Directorio de publicación: `dist`

## 🤝 Contribuir

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📝 Licencia

Este proyecto está bajo la Licencia MIT. Ver el archivo `LICENSE` para más detalles.

## 🆘 Soporte

Si tienes problemas o preguntas:

1. Revisa la documentación
2. Busca en los issues existentes
3. Crea un nuevo issue con detalles del problema

## 🎯 Roadmap

### Próximas Características
- [ ] Chat privado entre usuarios
- [ ] Sistema de calificaciones para grupos
- [ ] Integración con calendario académico
- [ ] Notificaciones push
- [ ] App móvil nativa
- [ ] Sistema de badges y logros

## 👥 Créditos

Desarrollado con ❤️ para la comunidad universitaria.

---

**¿Te gusta UniTasks?** ⭐ ¡Dale una estrella al repositorio!