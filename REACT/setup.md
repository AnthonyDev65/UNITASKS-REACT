# Guía de Configuración - Unitasks React

## 🚀 Instalación Rápida

### 1. Instalar dependencias
```bash
cd REACT
npm install
```

### 2. Configurar variables de entorno
El archivo `.env` ya está configurado con las credenciales de Supabase del proyecto original.

### 3. Ejecutar en desarrollo
```bash
npm run dev
```

La aplicación estará disponible en `http://localhost:5173`

## 🔑 Credenciales de Prueba

Puedes usar las mismas credenciales que en el proyecto Astro original, o crear nuevas cuentas desde la interfaz de registro.

## 📊 Estado del Port

### ✅ Funcionalidades Completadas
- [x] **Autenticación completa** (login/registro/logout)
- [x] **Dashboard funcional** con feed de posts
- [x] **Crear publicaciones** con modal
- [x] **Sistema de likes** con animaciones
- [x] **Navegación responsive** (desktop/mobile)
- [x] **Tema claro/oscuro** con persistencia
- [x] **Header con búsqueda** y menú de usuario
- [x] **Sidebar adaptativo** (colapsible en desktop)
- [x] **Bottom navigation** para móvil
- [x] **Notificaciones** (UI completa)
- [x] **Gestión de estado** con Zustand
- [x] **Realtime básico** (likes y comentarios)
- [x] **Diseño idéntico** al original
- [x] **Animaciones CSS** (fade-in, like, etc.)
- [x] **Loading screens** y spinners
- [x] **Toast notifications**
- [x] **Manejo de errores**

### 🚧 Funcionalidades Pendientes
- [ ] **Comentarios** (modal y funcionalidad completa)
- [ ] **Gestión de grupos** (crear, unirse, administrar)
- [ ] **Página de perfil** completa con edición
- [ ] **Búsqueda** funcional
- [ ] **Eventos** (crear y gestionar)
- [ ] **Guardados** (guardar y gestionar posts)
- [ ] **Realtime completo** (todas las subscripciones)
- [ ] **Upload de imágenes** (avatares y posts)
- [ ] **Notificaciones push**

## 🎯 Diferencias con el Original

### Ventajas del Port React
1. **Mejor interactividad** - Actualizaciones en tiempo real más fluidas
2. **Estado global** - Gestión centralizada con Zustand
3. **Componentes reutilizables** - Mejor organización del código
4. **TypeScript completo** - Mejor tipado y desarrollo
5. **Hooks personalizados** - Lógica reutilizable
6. **Mejor testing** - Preparado para tests unitarios

### Mantenido del Original
1. **Diseño idéntico** - Mismos colores, layout y animaciones
2. **Funcionalidades core** - Login, posts, likes funcionan igual
3. **Base de datos** - Mismo esquema de Supabase
4. **Responsive design** - Mismos breakpoints y comportamiento

## 🔧 Arquitectura

### Gestión de Estado
- **Zustand stores** para estado global
- **React hooks** para lógica de componentes
- **Supabase** para persistencia

### Estructura de Componentes
```
components/
├── Auth/           # Autenticación
├── Common/         # Header, Sidebar, etc.
├── Posts/          # Feed, PostCard, CreateForm
└── UI/             # Button, Modal, Avatar, etc.
```

### Hooks Personalizados
- `useAuth` - Autenticación y perfil
- `usePosts` - Gestión de publicaciones
- `useGroups` - Gestión de grupos
- `useRealtime` - Subscripciones en tiempo real
- `useNotifications` - Sistema de notificaciones

## 📱 Responsive Design

### Mobile (< 640px)
- Bottom navigation visible
- Sidebar oculto
- Layout de 1 columna
- Header compacto

### Tablet (640px - 1024px)
- Bottom navigation visible
- Sidebar colapsado (80px)
- Layout de 2 columnas
- Header completo

### Desktop (> 1024px)
- Bottom navigation oculto
- Sidebar expandido (256px)
- Layout de 3 columnas (Bento grid)
- Header completo con búsqueda

## 🎨 Sistema de Diseño

### Variables CSS
Todas las variables CSS del original están implementadas:
- `--bg-primary`, `--bg-secondary`, etc.
- `--text-primary`, `--text-secondary`, etc.
- `--accent-primary`, `--accent-blue`, etc.

### Componentes UI
- **Button** - Variantes primary, secondary, icon
- **Card** - Variantes default, hover, glass
- **Avatar** - Tamaños sm, md, lg con iniciales
- **Modal** - Overlay con animaciones
- **LoadingSpinner** - Diferentes tamaños

## 🚀 Próximos Pasos

### Prioridad Alta
1. **Implementar comentarios** - Modal y funcionalidad
2. **Completar grupos** - Crear, unirse, gestionar
3. **Página de perfil** - Edición completa

### Prioridad Media
1. **Búsqueda funcional** - Usuarios, grupos, posts
2. **Upload de imágenes** - Avatares y posts
3. **Eventos** - Sistema completo

### Prioridad Baja
1. **Notificaciones push** - Service worker
2. **PWA** - Instalable
3. **Tests** - Unitarios y E2E

## 🤝 Contribuir

El proyecto está listo para desarrollo colaborativo:

1. **Fork** el repositorio
2. **Crear rama** para feature
3. **Implementar** funcionalidad
4. **Crear PR** con descripción

### Convenciones
- **Componentes** en PascalCase
- **Hooks** con prefijo `use`
- **Tipos** en interfaces TypeScript
- **Estilos** con Tailwind CSS
- **Estado** con Zustand

---

**¡El port está funcional y listo para usar! 🎉**

Las funcionalidades core (auth, posts, likes, navegación) funcionan perfectamente. Las funcionalidades restantes se pueden implementar gradualmente.