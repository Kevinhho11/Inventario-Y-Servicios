# Sistema de Gestión de Servicios I&M

Una aplicación web completa para la gestión y seguimiento de solicitudes de servicios y respuestos, cotizaciones y repuestos integrada con Google Sheets.

## 🎯 Características Principales

- **Autenticación de Usuarios**: Sistema de login seguro con validación de credenciales
- **Gestión de Solicitudes**: Crear, editar y dar seguimiento a solicitudes de servicios
- **Cotizaciones**: Administración de cotizaciones y proveedores
- **Seguimiento de Repuestos**: Consulta y seguimiento del estado de repuestos
- **Panel de Control**: Dashboard con tablas y tarjetas de estado
- **Integración Google Sheets**: Sincronización automática de datos con hojas de cálculo
- **Control de Roles**: Permisos diferenciados para administradores, jefes, tecnicos y usuarios regulares

## 📋 Requisitos

- Navegador web moderno (Chrome, Firefox, Safari, Edge)
- Cuenta de Google para acceder a Google Sheets
- Acceso a Google Apps Script (para backend serverless)

## 🚀 Instalación

Este es un proyecto basado en **Google Apps Script**, por lo que se ejecuta directamente en Google Workspace sin necesidad de instalación local.

### Pasos para desplegarlo:

1. **Clonar el repositorio**
   ```bash
   git clone https://github.com/tu-usuario/servicios-im.git
   cd servicios-im
   ```

2. **Configurar Google Sheets**
   - Crear un nuevo Google Sheet o utilizar uno existente
   - Actualizar el ID del Sheet en los archivos `.gs` (buscar `openById()`)
   - Crear las siguientes hojas:
     - `REGISTRO_SERVICIOS` - Registro principal de solicitudes
     - `USUARIOS` - Datos de usuarios
     - `PROVEEDORES` - Información de proveedores
     - `FORMULARIO` - Configuración del formulario

3. **Desplegar con clasp**
   ```bash
   npm install -g @google/clasp
   clasp login
   clasp push
   clasp deploy
   ```

4. **Obtener la URL de la aplicación**
   - Acceder al proyecto en Apps Script
   - Desplegar como aplicación web
   - Copiar la URL pública

## 📁 Estructura del Proyecto

```
├── index.html                    # Página principal
├── login_servicios.html          # Módulo de autenticación
├── servicios_form.html           # Formulario de solicitudes
├── servicios_seguimiento.html    # Panel de seguimiento
├── navbar.html                   # Barra de navegación
├── templates.html                # Templates reutilizables
│
├── ServiciosFunctionsGS.js       # Funciones principales (Apps Script)
├── getCotizacionesServicios.gs   # Gestión de cotizaciones
├── function_principalgs.js       # Funciones de datos
├── envgs.js                      # Variables de entorno
│
├── basehtml.js                   # Scripts base de la aplicación
├── js_basehtml.js                # Utilidades JavaScript
├── documenthtml.js               # Funciones de documento
├── formulariohtml.js             # Lógica del formulario
├── seguimientohtml.js            # Lógica del seguimiento
│
├── csshtml.css                   # Estilos principales
└── README.md                     # Este archivo
```

## 🔧 Configuración

### Variables de Entorno

Editar `envgs.js` con tus configuraciones:

```javascript
const SHEET_ID = 'tu-id-de-sheet-aqui';
const CARPETA_COTIZACIONES = 'tu-id-de-carpeta-drive';
```

### Usuarios y Roles

Configurar usuarios en Google Sheet con campos:
- Cédula
- Nombre
- Correo
- Jefatura
- Rol (admin/usuario)

## 💻 Uso

### Para Usuarios Regulares

1. **Iniciar sesión** con cédula y contraseña
2. **Crear solicitud**: Ir a pestaña "Formulario" y completar los datos
3. **Seguimiento**: Ver estado de solicitudes en "Consulta de Repuestos"
4. **Adjuntar cotizaciones**: Agregar documentos PDF de cotizaciones

### Para Administradores

1. **Autorizar solicitudes**: Cambiar estado en el panel de administración
2. **Editar solicitudes**: Modificar datos si es necesario
3. **Generar reportes**: Exportar datos desde Google Sheet
4. **Gestionar proveedores**: Actualizar lista de proveedores autorizados

## 🎨 Características Técnicas

- **Frontend**: HTML5, Bootstrap 5, jQuery 3.7
- **Backend**: Google Apps Script (JavaScript)
- **Base de Datos**: Google Sheets
- **Almacenamiento**: Google Drive
- **UI/UX**: SweetAlert2, Bootstrap Icons, Spinner personalizado

## 📊 Flujo de Datos

```
Usuario → Formulario → Apps Script → Google Sheet → Panel de Admin → Actualización de Estado → Usuario Notificado
```

## 🔐 Seguridad

- Autenticación basada en cédula de usuario
- Control de acceso por roles
- Validación de datos en servidor (Apps Script)
- Integración segura con Google Workspace

## 🐛 Solución de Problemas

### La aplicación no carga
- Verificar que el ID del Sheet sea correcto
- Revisar permisos de acceso en Google Drive
- Limpiar caché del navegador

### Los datos no se guardan
- Verificar que Google Sheet tenga las columnas correctas
- Revisar logs de Apps Script
- Confirmar permisos de escritura en Google Sheet

### Error al desplegar
- Asegurar estar autenticado con `clasp login`
- Verificar que el ID del script de Apps Script sea correcto
- Revisar que Google Apps Script API esté habilitada

## 📞 Soporte

Para reportar problemas o sugerencias, crear un issue en este repositorio.

## 📄 Licencia

Este proyecto es propietario de Alimentos Doria. Todos los derechos reservados.

## 👥 Contribuidores

Desarrollado por KEVIN CAMILO DELGADO RESTREPO.

---

**Última actualización**: Enero 2026
