# Guía de Contribución - UniTasks

¡Gracias por tu interés en contribuir a UniTasks! Esta guía te ayudará a empezar.

## 🚀 Cómo Contribuir

### 1. Fork y Clone
```bash
# Fork el repositorio en GitHub
# Luego clona tu fork
git clone https://github.com/tu-usuario/UNITASKS-REACT.git
cd UNITASKS-REACT
```

### 2. Configurar el Entorno
```bash
# Instalar dependencias
npm install

# Configurar variables de entorno
cp .env.example .env
# Edita .env con tus credenciales de Supabase
```

### 3. Crear una Rama
```bash
# Crear rama para tu feature
git checkout -b feature/nombre-de-tu-feature

# O para un bugfix
git checkout -b fix/descripcion-del-bug
```

## 📝 Estándares de Código

### TypeScript
- Usa TypeScript para todos los archivos nuevos
- Define tipos apropiados para props y estados
- Evita `any` - usa tipos específicos

### Componentes React
```tsx
// ✅ Bueno
interface Props {
  title: string;
  isActive?: boolean;
}

export const MyComponent: React.FC<Props> = ({ title, isActive = false }) => {
  return <div className={`component ${isActive ? 'active' : ''}`}>{title}</div>;
};

// ❌ Evitar
export const MyComponent = (props: any) => {
  return <div>{props.title}</div>;
};
```

### Hooks Personalizados
- Prefija con `use`
- Incluye tipos de retorno
- Maneja estados de loading y error

```tsx
// ✅ Ejemplo
export function useMyData(): {
  data: MyData[];
  loading: boolean;
  error: string | null;
} {
  // implementación
}
```

### Estilos CSS
- Usa CSS custom properties para colores
- Mantén consistencia con el sistema de diseño
- Usa clases semánticas

```css
/* ✅ Bueno */
.post-card {
  background: var(--bg-secondary);
  border: 1px solid var(--border-primary);
  border-radius: var(--radius-md);
}

/* ❌ Evitar */
.post-card {
  background: #ffffff;
  border: 1px solid #e5e5e5;
}
```

## 🐛 Reportar Bugs

### Antes de Reportar
1. Busca en issues existentes
2. Verifica que sea reproducible
3. Prueba en la última versión

### Template de Bug Report
```markdown
**Descripción del Bug**
Descripción clara del problema.

**Pasos para Reproducir**
1. Ve a '...'
2. Haz clic en '...'
3. Observa el error

**Comportamiento Esperado**
Lo que debería pasar.

**Screenshots**
Si aplica, agrega screenshots.

**Entorno**
- OS: [ej. Windows 11]
- Navegador: [ej. Chrome 120]
- Versión: [ej. 1.0.0]
```

## ✨ Solicitar Features

### Template de Feature Request
```markdown
**¿Tu feature request está relacionada con un problema?**
Descripción clara del problema.

**Describe la solución que te gustaría**
Descripción clara de lo que quieres que pase.

**Describe alternativas consideradas**
Otras soluciones o features consideradas.

**Contexto adicional**
Screenshots, mockups, etc.
```

## 🔄 Proceso de Pull Request

### 1. Antes de Enviar
- [ ] El código compila sin errores
- [ ] Los tests pasan (si existen)
- [ ] El código sigue los estándares
- [ ] Se actualizó la documentación si es necesario

### 2. Descripción del PR
```markdown
## Descripción
Breve descripción de los cambios.

## Tipo de Cambio
- [ ] Bug fix
- [ ] Nueva feature
- [ ] Breaking change
- [ ] Documentación

## ¿Cómo se ha probado?
Describe las pruebas realizadas.

## Checklist
- [ ] Mi código sigue los estándares del proyecto
- [ ] He realizado una auto-revisión
- [ ] He comentado mi código donde es necesario
- [ ] He actualizado la documentación
```

### 3. Revisión
- Mantén el PR enfocado en un solo cambio
- Responde a los comentarios de revisión
- Actualiza el PR según feedback

## 🏗️ Estructura del Proyecto

### Agregar Nuevos Componentes
```
src/components/
├── NuevoModulo/
│   ├── index.ts          # Exportaciones
│   ├── ComponenteA.tsx   # Componente principal
│   ├── ComponenteB.tsx   # Componente secundario
│   └── types.ts          # Tipos específicos
```

### Agregar Nuevas Páginas
```
src/pages/
├── NuevaPagina.tsx       # Componente de página
└── NuevaPagina.css       # Estilos específicos (si es necesario)
```

### Agregar Nuevos Hooks
```
src/hooks/
├── useNuevoHook.ts       # Hook personalizado
└── __tests__/            # Tests del hook (opcional)
    └── useNuevoHook.test.ts
```

## 🎨 Guías de UI/UX

### Colores
Usa las variables CSS definidas:
```css
--bg-primary: Color de fondo principal
--bg-secondary: Color de fondo secundario
--text-primary: Color de texto principal
--accent-primary: Color de acento principal
```

### Iconos
- Usa Remix Icons: `ri-icon-name`
- Mantén consistencia en tamaños
- Usa iconos semánticamente apropiados

### Responsive Design
- Mobile first approach
- Usa breakpoints consistentes
- Prueba en diferentes dispositivos

## 🧪 Testing (Futuro)

Cuando se implementen tests:
```bash
# Ejecutar tests
npm run test

# Tests en modo watch
npm run test:watch

# Coverage
npm run test:coverage
```

## 📚 Recursos Útiles

- [React Documentation](https://react.dev/)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [Supabase Documentation](https://supabase.com/docs)
- [Remix Icons](https://remixicon.com/)

## ❓ ¿Necesitas Ayuda?

- Abre un issue con la etiqueta `question`
- Revisa la documentación existente
- Busca en issues cerrados

## 🙏 Reconocimientos

Todos los contribuidores serán reconocidos en el README principal.

---

¡Gracias por contribuir a UniTasks! 🎉