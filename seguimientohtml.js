// === SNIPPET PARA RESTAURAR USUARIO DESDE SESSIONSTORAGE ===
try {
    const usuarioInfoStr = sessionStorage.getItem('usuarioInfo');
    if (usuarioInfoStr) {
        usuarioInfo = JSON.parse(usuarioInfoStr);
        if (typeof window !== 'undefined') {
            window.usuarioInfo = usuarioInfo;
            window.usuarioLogueado = usuarioInfo;
            window.nombreAutorizador = usuarioInfo.nombreR;
        }
    }
} catch (e) {
    usuarioInfo = {};
}

// Variables globales para roles
window.isAdmin = false;
window.isJefeServicios = false;
window.isTecnicoServicios = false;

// Variable global para almacenar las solicitudes
window.solicitudesData = [];

// FUNCIÓN CORREGIDA PARA DETECTAR ROLES - BASADA EN LA TABLA DE USUARIOS
// FUNCIÓN CORREGIDA PARA DETECTAR ROLES - BASADA EN CÉDULA Y DATA_USER
// FUNCIÓN MEJORADA PARA DETECTAR ROLES CON DEBUG COMPLETO
function detectarRolUsuario() {
    let usuario = window.usuarioInfo || {};
    let cedula = sessionStorage.getItem('cedulaUsuarioActual') || '';
    
    console.log('🔍🔍🔍 DETECTANDO ROL - INICIO 🔍🔍🔍');
    console.log('📝 Cédula:', cedula);
    console.log('👤 Usuario info:', usuario);
    
    // Limpiar roles anteriores
    window.isAdmin = false;
    window.isJefeServicios = false;
    window.isTecnicoServicios = false;
    
    // PRIMERO: Buscar en data_user por cédula
    if (cedula && typeof data_user !== 'undefined' && Array.isArray(data_user)) {
        console.log('🔍 Buscando en data_user con cédula:', cedula);
        console.log('📊 data_user length:', data_user.length);
        
        var usuarioEncontrado = data_user.find(user => {
            console.log('🔎 Comparando:', String(user[1]), 'con', cedula);
            return String(user[1]) === cedula;
        });
        
        if (usuarioEncontrado) {
            console.log('✅ USUARIO ENCONTRADO EN DATA_USER:', usuarioEncontrado);
            
            // El rol está en la posición 5 del array según tu estructura
            var rol = String(usuarioEncontrado[5] || '').toUpperCase();
            console.log('🎯 ROL ENCONTRADO:', rol);
            
            // Detectar rol específicamente
            if (rol.includes('ADMIN')) {
                window.isAdmin = true;
                console.log('🎉 ROL ASIGNADO: ADMIN');
            } else if (rol.includes('JEFE')) {
                window.isJefeServicios = true;
                console.log('🎉 ROL ASIGNADO: JEFE');
            } else if (rol.includes('TECNICO')) {
                window.isTecnicoServicios = true;
                console.log('🎉 ROL ASIGNADO: TECNICO');
            } else {
                console.log('❌ ROL NO RECONOCIDO:', rol);
                // Fallback por defecto a TÉCNICO
                window.isTecnicoServicios = true;
                console.log('🔄 ROL ASIGNADO POR DEFECTO: TECNICO');
            }
        } else {
            console.log('❌ USUARIO NO ENCONTRADO EN DATA_USER');
        }
    } else {
        console.log('❌ NO SE PUEDE BUSCAR EN DATA_USER:', {
            cedula: !!cedula,
            data_user: typeof data_user,
            esArray: Array.isArray(data_user)
        });
    }
    
    console.log('🎭 ESTADO FINAL DE ROLES:', {
        isAdmin: window.isAdmin,
        isJefe: window.isJefeServicios,
        isTecnico: window.isTecnicoServicios
    });
    console.log('🔍🔍🔍 DETECTANDO ROL - FIN 🔍🔍🔍');
}

// FUNCIÓN TEMPORAL PARA FORZAR ROL JEFE - ELIMINAR DESPUÉS
function forzarRolJefe() {
    console.log('🔄 FORZANDO ROL JEFE TEMPORALMENTE');
    window.isAdmin = false;
    window.isJefeServicios = true;
    window.isTecnicoServicios = false;
    aplicarRestriccionesPorRol();
}

// FUNCIÓN PARA INICIALIZAR RESTRICCIONES DESDE EL LOGIN
function inicializarRestriccionesServicios() {
    console.log('🔧 Inicializando restricciones de servicios...');
    
    // Aplicar restricciones de rol
    aplicarRestriccionesPorRol();
    
    // Cargar datos iniciales
    console.log('=== INICIALIZANDO SEGUIMIENTO (tras login) ===');
    if (typeof cargarDatosIniciales === 'function') {
        cargarDatosIniciales();
    }
}

// FUNCIÓN MEJORADA PARA APLICAR RESTRICCIONES
// FUNCIÓN MEJORADA PARA APLICAR RESTRICCIONES
// FUNCIÓN MEJORADA PARA APLICAR RESTRICCIONES
function aplicarRestriccionesPorRol() {
    console.log('🎯🎯🎯 APLICANDO RESTRICCIONES - INICIO 🎯🎯🎯');
    
    detectarRolUsuario();
    
    console.log('🎯 Roles detectados para restricciones:', {
        isAdmin: window.isAdmin,
        isJefe: window.isJefeServicios,
        isTecnico: window.isTecnicoServicios
    });

    // ADMIN: Mostrar todo
    if (window.isAdmin) {
        console.log('🔧 CONFIGURANDO VISTA ADMIN');
        document.querySelectorAll('.admin-only, .btn-cotizaciones, .btn-editar').forEach(el => {
            el.style.display = 'flex';
        });
        // Mostrar todos los tabs
        ['tabPorAprobar', 'tabRechazadas', 'tabPospuestas', 'tabAprobadas'].forEach(tabId => {
            const tab = document.getElementById(tabId);
            if (tab) {
                tab.style.display = '';
                console.log('✅ Mostrando tab ADMIN:', tabId);
            }
        });
        console.log('✅ CONFIGURACIÓN ADMIN COMPLETADA');
        return;
    }

    // JEFE: Puede ver todo pero sin botones de editar/cotizaciones
    if (window.isJefeServicios) {
        console.log('🔧 CONFIGURANDO VISTA JEFE');
        
        // Ocultar botones específicos
        document.querySelectorAll('.btn-cotizaciones, .btn-editar').forEach(el => {
            el.style.display = 'none';
            console.log('❌ Ocultando botón JEFE:', el.className);
        });
        
        // Mostrar todos los tabs
        ['tabPorAprobar', 'tabRechazadas', 'tabPospuestas', 'tabAprobadas'].forEach(tabId => {
            const tab = document.getElementById(tabId);
            if (tab) {
                tab.style.display = '';
                console.log('✅ Mostrando tab JEFE:', tabId);
            }
        });
        
        // Mostrar todos los contenedores
        ['contentCardAPB', 'contentCardRechazadas', 'contentCardPospuestas'].forEach(containerId => {
            const container = document.getElementById(containerId);
            if (container) {
                container.style.display = '';
                console.log('✅ Mostrando contenedor JEFE:', containerId);
            }
        });
        
        console.log('✅ CONFIGURACIÓN JEFE COMPLETADA');
        return;
    }

    // TÉCNICO: Ver todo pero sin poder modificar nada
    if (window.isTecnicoServicios) {
        console.log('🔧 CONFIGURANDO VISTA TÉCNICO (solo lectura, todo visible)');
        // Mostrar todos los tabs
        ['tabPorAprobar', 'tabRechazadas', 'tabPospuestas', 'tabAprobadas'].forEach(tabId => {
            const tab = document.getElementById(tabId);
            if (tab) {
                tab.style.display = '';
                console.log('✅ Mostrando tab TÉCNICO:', tabId);
            }
        });
        // Mostrar todos los contenedores
        ['contentCardAPB', 'contentCardRechazadas', 'contentCardPospuestas'].forEach(containerId => {
            const container = document.getElementById(containerId);
            if (container) {
                container.style.display = '';
                console.log('✅ Mostrando contenedor TÉCNICO:', containerId);
            }
        });
        // Ocultar botones de edición y cotizaciones
        document.querySelectorAll('.btn-cotizaciones, .btn-editar').forEach(el => {
            el.style.display = 'none';
        });
        // Deshabilitar todos los selects de estado
        document.querySelectorAll('.estado-select').forEach(el => {
            el.disabled = true;
            el.style.background = '#f8f9fa';
        });
        // Ocultar contenedores de botones
        document.querySelectorAll('.botones').forEach(el => {
            el.style.display = 'none';
        });
        console.log('✅ CONFIGURACIÓN TÉCNICO SOLO LECTURA COMPLETADA');
        return;
    }

    console.warn('⚠️⚠️⚠️ NO SE PUDO DETERMINAR NINGÚN ROL');
    console.log('🎯🎯🎯 APLICANDO RESTRICCIONES - FIN 🎯🎯🎯');
}
    console.warn('⚠️ No se pudo determinar ningún rol, mostrando vista mínima por seguridad');


// MODIFICAR LA FUNCIÓN DE INICIALIZACIÓN PARA QUE NO SE ACTIVE AUTOMÁTICAMENTE
document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 Inicializando aplicación de servicios...');
    
    var appContainer = document.getElementById('serviciosAppContainer');
    if (appContainer) appContainer.style.display = 'none';

    // Verificar si ya hay un usuario logueado
    function verificarUsuarioLogueado() {
        const cedula = sessionStorage.getItem('cedulaUsuarioActual');
        const usuarioInfoStr = sessionStorage.getItem('usuarioInfo');
        
        if (cedula && usuarioInfoStr) {
            try {
                window.usuarioInfo = JSON.parse(usuarioInfoStr);
                window.usuarioLogueado = window.usuarioInfo;
                window.nombreAutorizador = window.usuarioInfo.nombreR;
                
                // Usuario ya logueado, mostrar UI
                if (appContainer) appContainer.style.display = '';
                
                console.log('👤 Usuario ya logueado:', window.usuarioInfo);
                
                // Aplicar restricciones y cargar datos
                aplicarRestriccionesPorRol();
                if (typeof cargarDatosIniciales === 'function') {
                    cargarDatosIniciales();
                }
            } catch (e) {
                console.error('Error al parsear usuarioInfo:', e);
            }
        } else {
            console.log('⏳ Esperando login del usuario...');
            setTimeout(verificarUsuarioLogueado, 100);
        }
    }
    
    verificarUsuarioLogueado();

    // Lógica para botón Salir: solo cerrar sesión de servicios y redirigir al menú de I&M
    // Apps Script: usar rutas absolutas y asegurar ejecución tras el DOM
    function configurarBotonesMenuSalir() {
        // URL base de la webapp de Apps Script
        var webAppUrl = 'https://script.google.com/a/macros/pastascomarrico.com/s/AKfycbygug9oyiQyMq25eKRDJYtmFKXQlt8hrJX_YoC9n8GcK0h7l1TCGeimEJEnK2lVPrrt/exec';

        // Botón Menú: redirige al menú usando parámetro page=menu
        var btnMenu = document.querySelector('.btn-menu');
        if (btnMenu) {
            btnMenu.onclick = function(e) {
                e.preventDefault();
                window.location.href = webAppUrl + '?page=menu';
            };
        }
        // Botón Salir: limpia sesión y redirige al login usando parámetro page=login
        var btnSalir = document.querySelector('.btn-salir');
        if (btnSalir) {
            btnSalir.onclick = function(e) {
                e.preventDefault();
                sessionStorage.clear();
                window.location.href = webAppUrl + '?page=login';
            };
        }
    }
    setTimeout(configurarBotonesMenuSalir, 0);
});
// FUNCIÓN MEJORADA PARA CARGAR DATOS
function cargarDatosIniciales() {
    console.log('📊 Cargando datos iniciales...');
    console.log('🎭 Estado de roles:', {
        isAdmin: window.isAdmin,
        isJefe: window.isJefeServicios,
        isTecnico: window.isTecnicoServicios
    });
    
    if (typeof google !== 'undefined' && google.script && google.script.run) {
        google.script.run
            .withSuccessHandler(function(result) {
                console.log('✅ Datos cargados exitosamente');
                
                var datos = [];
                if (Array.isArray(result)) {
                    datos = result;
                } else if (typeof result === 'string') {
                    try {
                        datos = JSON.parse(result);
                    } catch (e) {
                        console.error('Error parseando JSON:', e);
                    }
                }
                
                window.solicitudesData = datos;
                console.log('📋 Datos a renderizar:', datos.length, 'elementos');
                renderSolicitudesPorEstado(datos);
            })
            .withFailureHandler(function(error) {
                console.error('❌ Error al cargar datos:', error);
                mostrarMensaje('Error al cargar los datos: ' + error, 'error');
            })
            .getCotizacionesServicios();
    } else {
        console.error('❌ Google Apps Script no está disponible');
    }
}

// FUNCIÓN MEJORADA PARA RENDERIZAR POR ESTADO
// FUNCIÓN CORREGIDA PARA RENDERIZAR POR ESTADO
function renderSolicitudesPorEstado(solicitudes) {
    console.log('🎨 Renderizando solicitudes por estado');
    console.log('👥 Rol actual - Admin:', window.isAdmin, 'Jefe:', window.isJefeServicios, 'Técnico:', window.isTecnicoServicios);


    // --- Lógica de filtrado general para todos los tabs ---
    function getFiltroValue(select) {
        return select && select.value ? select.value : '';
    }
    function getTextoValue(input) {
        return input && input.value ? input.value.trim().toLowerCase() : '';
    }
    // --- Filtro para la tabla de aprobadas ---
    var selectFiltro = document.getElementById('buscadorFiltro');
    var inputFiltro = document.getElementById('buscadorTexto');
    var btnBuscarTabla = document.getElementById('btnBuscarTabla');
    if (!btnBuscarTabla && selectFiltro && inputFiltro) {
        // Restaurar layout: select en primera columna, input+botón en segunda columna
        var row = inputFiltro.closest('.row');
        if (row) {
            var colInput = row.querySelector('.col-md-8');
            if (colInput) {
                var inputGroup = document.createElement('div');
                inputGroup.className = 'd-flex align-items-center';
                inputFiltro.classList.add('w-75');
                inputFiltro.style.maxWidth = '300px';
                btnBuscarTabla = document.createElement('button');
                btnBuscarTabla.type = 'button';
                btnBuscarTabla.id = 'btnBuscarTabla';
                btnBuscarTabla.className = 'btn btn-primary ms-2';
                btnBuscarTabla.innerHTML = '<i class="bi bi-search"></i> Buscar';
                inputGroup.appendChild(inputFiltro);
                inputGroup.appendChild(btnBuscarTabla);
                colInput.innerHTML = '';
                colInput.appendChild(inputGroup);
            }
        }
    }
    function filtrarSolicitudesAprobadas() {
        var campo = getFiltroValue(selectFiltro);
        var texto = getTextoValue(inputFiltro);
        var datos = window.solicitudesData.filter(s => s['ESTADO DE AUTORIZACION'] === 'Autorizado');
        if (!campo || !texto) {
            renderSolicitudesAprobadasTabla(datos);
            return;
        }
        var filtrados = datos.filter(function(s) {
            switch (campo) {
                case 'fecha':
                    return (s['FECHA SOLICITUD'] && String(s['FECHA SOLICITUD']).toLowerCase().includes(texto));
                case 'status-compra':
                    return (s['ESTADO DE LA ORDEN'] && String(s['ESTADO DE LA ORDEN']).toLowerCase().includes(texto));
                case 'codigo':
                    return (s['PROVEEDOR'] && String(s['PROVEEDOR']).toLowerCase().includes(texto));
                case 'jefatura':
                    return (s['JEFATURA'] && String(s['JEFATURA']).toLowerCase().includes(texto));
                case 'solicitante':
                    return (s['SOLICITA'] && String(s['SOLICITA']).toLowerCase().includes(texto));
                default:
                    return true;
            }
        });
        renderSolicitudesAprobadasTabla(filtrados);
    }
    if (btnBuscarTabla) {
        btnBuscarTabla.onclick = filtrarSolicitudesAprobadas;
        inputFiltro.addEventListener('keydown', function(e) {
            if (e.key === 'Enter') filtrarSolicitudesAprobadas();
        });
    }

    // --- Filtros para los cards (pendientes, rechazadas, pospuestas) ---
    function setupCardFiltro(tabId, contenedorId) {
        var tab = document.getElementById(tabId);
        if (!tab) return;
        var select = tab.querySelector('.buscadorFiltroCard');
        var input = tab.querySelector('.buscadorTextoCard');
        var btnBuscar = tab.querySelector('.btnBuscarCard');
        if (!btnBuscar && input) {
            // Restaurar layout: select en primera columna, input+botón en segunda columna
            var row = input.closest('.row');
            if (row) {
                var colInput = row.querySelector('.col-md-8');
                if (colInput) {
                    var inputGroup = document.createElement('div');
                    inputGroup.className = 'd-flex align-items-center';
                    input.classList.add('w-75');
                    input.style.maxWidth = '300px';
                    btnBuscar = document.createElement('button');
                    btnBuscar.type = 'button';
                    btnBuscar.className = 'btn btn-primary ms-2 btnBuscarCard';
                    btnBuscar.innerHTML = '<i class="bi bi-search"></i> Buscar';
                    inputGroup.appendChild(input);
                    inputGroup.appendChild(btnBuscar);
                    colInput.innerHTML = '';
                    colInput.appendChild(inputGroup);
                }
            }
        }
        function filtrar() {
            var campo = getFiltroValue(select);
            var texto = getTextoValue(input);
            var datos = window.solicitudesData.filter(function(s) {
                if (contenedorId === 'contentCardAPB') return !['Autorizado','Rechazado','Pospuesto','Sin autorización'].includes(s['ESTADO DE AUTORIZACION']);
                if (contenedorId === 'contentCardRechazadas') return s['ESTADO DE AUTORIZACION'] === 'Rechazado';
                if (contenedorId === 'contentCardPospuestas') return s['ESTADO DE AUTORIZACION'] === 'Pospuesto';
                return false;
            });
            if (!campo || !texto) {
                renderSolicitudesEnContenedor(datos, contenedorId, contenedorId !== 'contentCardAPB');
                return;
            }
            var filtrados = datos.filter(function(s) {
                switch (campo) {
                    case 'fecha':
                        return (s['FECHA SOLICITUD'] && String(s['FECHA SOLICITUD']).toLowerCase().includes(texto));
                    case 'estado':
                        return (s['ESTADO DE AUTORIZACION'] && String(s['ESTADO DE AUTORIZACION']).toLowerCase().includes(texto));
                    case 'codigo':
                        return (s['PROVEEDOR'] && String(s['PROVEEDOR']).toLowerCase().includes(texto));
                    case 'jefatura':
                        return (s['JEFATURA'] && String(s['JEFATURA']).toLowerCase().includes(texto));
                    case 'solicitante':
                        return (s['SOLICITA'] && String(s['SOLICITA']).toLowerCase().includes(texto));
                    default:
                        return true;
                }
            });
            renderSolicitudesEnContenedor(filtrados, contenedorId, contenedorId !== 'contentCardAPB');
        }
        if (btnBuscar) {
            btnBuscar.onclick = filtrar;
            if (input) {
                input.addEventListener('keydown', function(e) {
                    if (e.key === 'Enter') filtrar();
                });
            }
        }
    }
    setupCardFiltro('porAprobar', 'contentCardAPB');
    setupCardFiltro('rechazadas', 'contentCardRechazadas');
    setupCardFiltro('pospuestas', 'contentCardPospuestas');

    // --- Renderizado por rol con filtros ---
    var pendientes = solicitudes.filter(s => !['Autorizado', 'Rechazado', 'Pospuesto', 'Sin autorización'].includes(s['ESTADO DE AUTORIZACION']));
    var autorizadas = solicitudes.filter(s => s['ESTADO DE AUTORIZACION'] === 'Autorizado');
    var rechazadas = solicitudes.filter(s => s['ESTADO DE AUTORIZACION'] === 'Rechazado');
    var pospuestas = solicitudes.filter(s => s['ESTADO DE AUTORIZACION'] === 'Pospuesto');

    // Obtener nombre y jefatura del usuario actual
    var nombreUsuario = '';
    var jefaturaUsuario = '';
    if (window.usuarioInfo) {
        if (window.usuarioInfo.nombreR) nombreUsuario = String(window.usuarioInfo.nombreR).trim();
        // Usar jefaturaR si existe, si no jefatura
        if (window.usuarioInfo.jefaturaR) {
            jefaturaUsuario = String(window.usuarioInfo.jefaturaR).trim();
        } else if (window.usuarioInfo.jefatura) {
            jefaturaUsuario = String(window.usuarioInfo.jefatura).trim();
        }
    }
    if (!nombreUsuario && sessionStorage.getItem('nombreUsuarioActual')) {
        nombreUsuario = String(sessionStorage.getItem('nombreUsuarioActual')).trim();
    }
    if (!jefaturaUsuario && sessionStorage.getItem('jefaturaUsuarioActual')) {
        jefaturaUsuario = String(sessionStorage.getItem('jefaturaUsuarioActual')).trim();
    }
    // Log de depuración de usuario y jefatura
    if (window.isJefeServicios) {
        console.log('[Jefe] Usuario logueado:', {nombreUsuario, jefaturaUsuario, usuarioInfo: window.usuarioInfo});
    }
    // Para técnicos: solo las que solicitó el usuario, sin importar jefatura
    // Comparación robusta: frases completas y palabras clave
    function perteneceAJefatura(jefaturaSolicitud, jefaturaUsuario) {
        if (!jefaturaSolicitud || !jefaturaUsuario) {
            console.log('[perteneceAJefatura] ❌ jefaturaSolicitud o jefaturaUsuario vacío:', {jefaturaSolicitud, jefaturaUsuario});
            return false;
        }
        var jefaturasJefe = jefaturaUsuario.split(',').map(a => a.trim().toUpperCase());
        var jefaturaSol = jefaturaSolicitud.trim().toUpperCase();
        console.log('[perteneceAJefatura] Comparando:', {jefaturasJefe, jefaturaSol});
        for (let area of jefaturasJefe) {
            if (!area) continue;
            if (jefaturaSol.includes(area) || area.includes(jefaturaSol)) {
                console.log('[perteneceAJefatura] ✅ Coincidencia de frase:', {area, jefaturaSol});
                return true;
            }
        }
        var palabrasJefe = jefaturasJefe.join(' ').replace(/[-/]/g, ' ').split(/\s+/);
        var palabrasSolicitud = jefaturaSol.replace(/[-/]/g, ' ').split(/\s+/);
        var coincidenciaPalabra = palabrasSolicitud.some(palabra => palabra && palabrasJefe.includes(palabra));
        if (coincidenciaPalabra) {
            console.log('[perteneceAJefatura] ✅ Coincidencia de palabra:', {palabrasJefe, palabrasSolicitud});
        } else {
            console.log('[perteneceAJefatura] ❌ Sin coincidencia:', {palabrasJefe, palabrasSolicitud});
        }
        return coincidenciaPalabra;
    }
    if (window.isTecnicoServicios) {
        var pendientes = solicitudes.filter(s => !['Autorizado', 'Rechazado', 'Pospuesto', 'Sin autorización'].includes(s['ESTADO DE AUTORIZACION']) && String(s['SOLICITA']).trim() === nombreUsuario);
        var autorizadas = solicitudes.filter(s => s['ESTADO DE AUTORIZACION'] === 'Autorizado' && String(s['SOLICITA']).trim() === nombreUsuario);
        var rechazadas = solicitudes.filter(s => s['ESTADO DE AUTORIZACION'] === 'Rechazado' && String(s['SOLICITA']).trim() === nombreUsuario);
        var pospuestas = solicitudes.filter(s => s['ESTADO DE AUTORIZACION'] === 'Pospuesto' && String(s['SOLICITA']).trim() === nombreUsuario);
        renderSolicitudesEnContenedor(pendientes, 'contentCardAPB', false, true);
        renderSolicitudesAprobadasTabla(autorizadas, true, false, true);
        renderSolicitudesEnContenedor(rechazadas, 'contentCardRechazadas', false, true);
        renderSolicitudesEnContenedor(pospuestas, 'contentCardPospuestas', false, true);
        return;
    }
    // Para jefes: todas las de cualquiera de sus jefaturas
    if (window.isJefeServicios) {
        var pendientes = solicitudes.filter(s => {
            console.log('[Jefe] Analizando solicitud:', {jefaturaSolicitud: s['JEFATURA'], jefaturaUsuario});
            var res = !['Autorizado', 'Rechazado', 'Pospuesto', 'Sin autorización'].includes(s['ESTADO DE AUTORIZACION']) && perteneceAJefatura(String(s['JEFATURA']), jefaturaUsuario);
            if (!res) {
                console.log('[Jefe] No pasa filtro:', {
                    estado: s['ESTADO DE AUTORIZACION'],
                    jefaturaSolicitud: s['JEFATURA'],
                    jefaturaUsuario
                });
            }
            return res;
        });
        var autorizadas = solicitudes.filter(s => {
            console.log('[Jefe] Analizando solicitud:', {jefaturaSolicitud: s['JEFATURA'], jefaturaUsuario});
            var res = s['ESTADO DE AUTORIZACION'] === 'Autorizado' && perteneceAJefatura(String(s['JEFATURA']), jefaturaUsuario);
            if (!res) {
                console.log('[Jefe] No pasa filtro:', {
                    estado: s['ESTADO DE AUTORIZACION'],
                    jefaturaSolicitud: s['JEFATURA'],
                    jefaturaUsuario
                });
            }
            return res;
        });
        var rechazadas = solicitudes.filter(s => {
            console.log('[Jefe] Analizando solicitud:', {jefaturaSolicitud: s['JEFATURA'], jefaturaUsuario});
            var res = s['ESTADO DE AUTORIZACION'] === 'Rechazado' && perteneceAJefatura(String(s['JEFATURA']), jefaturaUsuario);
            if (!res) {
                console.log('[Jefe] No pasa filtro:', {
                    estado: s['ESTADO DE AUTORIZACION'],
                    jefaturaSolicitud: s['JEFATURA'],
                    jefaturaUsuario
                });
            }
            return res;
        });
        var pospuestas = solicitudes.filter(s => {
            console.log('[Jefe] Analizando solicitud:', {jefaturaSolicitud: s['JEFATURA'], jefaturaUsuario});
            var res = s['ESTADO DE AUTORIZACION'] === 'Pospuesto' && perteneceAJefatura(String(s['JEFATURA']), jefaturaUsuario);
            if (!res) {
                console.log('[Jefe] No pasa filtro:', {
                    estado: s['ESTADO DE AUTORIZACION'],
                    jefaturaSolicitud: s['JEFATURA'],
                    jefaturaUsuario
                });
            }
            return res;
        });
        renderSolicitudesEnContenedor(pendientes, 'contentCardAPB', true);
        renderSolicitudesAprobadasTabla(autorizadas, false, true);
        renderSolicitudesEnContenedor(rechazadas, 'contentCardRechazadas', true);
        renderSolicitudesEnContenedor(pospuestas, 'contentCardPospuestas', true);
        return;
    }
    if (window.isAdmin) {
        renderSolicitudesEnContenedor(pendientes, 'contentCardAPB');
        renderSolicitudesAprobadasTabla(autorizadas);
        renderSolicitudesEnContenedor(rechazadas, 'contentCardRechazadas');
        renderSolicitudesEnContenedor(pospuestas, 'contentCardPospuestas');
        return;
    }
    console.warn('⚠️ No se pudo determinar el rol para renderizar');
}

// FUNCIÓN MEJORADA PARA RENDERIZAR TABLA DE APROBADAS
function renderSolicitudesAprobadasTabla(solicitudes, soloDetalles = false, esJefe = false) {
    console.log('📋 Renderizando tabla aprobadas:', {
        cantidad: solicitudes.length,
        soloDetalles: soloDetalles,
        esJefe: esJefe
    });
    
    var tbody = document.getElementById('tb-repo-status-finalizado');
    if (!tbody) {
        console.error('❌ No se encontró tbody para tabla aprobadas');
        return;
    }

    // Definir columnas (sin CORREO)
    var columns = [
        { key: 'ID', label: 'ID' },
        { key: 'FECHA SOLICITUD', label: 'FECHA SOLICITUD', format: formatFecha },
        { key: 'SOLICITA', label: 'SOLICITA' },
        { key: 'JEFATURA', label: 'JEFATURA' },
        { key: 'PROVEEDOR', label: 'PROVEEDOR' },
        { key: 'N° ACREEDOR', label: 'N° ACREEDOR' },
        { key: 'VALOR COLOMBIA', label: 'VALOR COLOMBIA' },
        { key: 'DESCRIPCION SERVICIO', label: 'DESCRIPCION SERVICIO' },
        { key: 'PDF COTIZACION', label: 'PDF COTIZACION', isLink: true },
        { key: 'FECHA APROBACION', label: 'FECHA APROBACION', format: formatFecha },
        { key: 'COORDINADOR QUE AUTORIZA', label: 'COORDINADOR QUE AUTORIZA' },
        { key: 'PRIORIDAD', label: 'PRIORIDAD' },
        { key: 'FECHA GENERACION ORDEN', label: 'FECHA GENERACION ORDEN', format: formatFecha },
        { key: 'SOLPED', label: 'SOLPED' },
        { key: 'ODEN DE COMPRA', label: 'ODEN DE COMPRA' },
        { key: 'ESTADO DE LA ORDEN', label: 'ESTADO DE LA ORDEN' },
        { key: 'PDF ORDEN DE COMPRA', label: 'PDF ORDEN DE COMPRA', isLink: true },
        { key: 'FACTURACION DE SERVICIO', label: 'FACTURACION DE SERVICIO' },
        { key: 'Estado Servicio', label: 'Estado Servicio' },
        { key: 'FECHA DE FACTURACION', label: 'FECHA DE FACTURACION', format: formatFecha },
        { key: 'Consecutivo salida de repuesto', label: 'Consecutivo salida de repuesto' },
        { key: 'MES DE APROBACION', label: 'MES DE APROBACION' },
        { key: 'AÑO APROBACION', label: 'AÑO APROBACION' },
        { key: 'MES DE FACTURACION', label: 'MES DE FACTURACION' },
        { key: 'AÑO FACTURACION', label: 'AÑO FACTURACION' },
        { key: 'TOTAL', label: 'TOTAL' },
        { key: 'EN PROCESO', label: 'EN PROCESO' },
        { key: 'FINALIZADOS', label: 'FINALIZADOS' },
        { key: 'PLANEACION FACTURACION', label: 'PLANEACION FACTURACION' }
    ];


    // Siempre mostrar estas columnas aunque estén vacías
    var columnasSiempreVisibles = ['SOLPED', 'ODEN DE COMPRA', 'PDF ORDEN DE COMPRA', 'FACTURACION DE SERVICIO', 'ESTADO DE LA ORDEN'];

    var columnsToShow = columns.filter(function(col) {
        if (columnasSiempreVisibles.includes(col.key)) return true;
        return solicitudes.some(function(s) {
            var val = s[col.key];
            if (col.format) val = col.format(val);
            if (col.isLink) val = s[col.key] ? 'link' : '';
            return val && String(val).trim() !== '';
        });
    });

    // Agregar columna Acciones al inicio
    columnsToShow.unshift({ key: '__acciones', label: 'Acciones' });

    // Render encabezados
    var thead = tbody.parentElement.querySelector('thead');
    if (thead) {
        thead.innerHTML = '<tr>' + columnsToShow.map(col => `<th>${col.label}</th>`).join('') + '</tr>';
    }

    // Render cuerpo de la tabla
    tbody.innerHTML = '';
    if (solicitudes.length === 0) {
        tbody.innerHTML = `<tr><td colspan="${columnsToShow.length}" class="text-center">No hay resultados para mostrar</td></tr>`;
        return;
    }

    solicitudes.forEach(function(s) {
        var tr = document.createElement('tr');
        tr.innerHTML = columnsToShow.map(function(col) {
            if (col.key === '__acciones') {
                // TÉCNICO: Solo botón detalles, sin editar, y si es solo lectura, ni siquiera mostrar botón si se requiere
                if (arguments.length > 3 && arguments[3] === true) { // esTecnicoSoloLectura
                    return `<td></td>`;
                }
                if (soloDetalles) {
                    return `<td>
                        <button type="button" class="btn btn-info btn-sm" onclick="verDetalles(window.solicitudesData.find(x => x.ID == '${s.ID}'))">
                            Detalles
                        </button>
                    </td>`;
                }
                // JEFE: Sin botones de editar
                else if (esJefe) {
                    return `<td>
                        <button type="button" class="btn btn-info btn-sm" onclick="verDetalles(window.solicitudesData.find(x => x.ID == '${s.ID}'))">
                            Detalles
                        </button>
                    </td>`;
                }
                // ADMIN: Botón editar
                else if (window.isAdmin) {
                    return `<td>
                        <button type="button" class="btn btn-primary btn-sm" onclick="abrirModalEdicion(window.solicitudesData.find(x => x.ID == '${s.ID}'))">
                            Editar
                        </button>
                    </td>`;
                }
                // Por defecto, sin acciones
                return `<td></td>`;
            }

            var val = s[col.key];
            if (col.format) val = col.format(val);
            if (col.isLink) {
                return val ? `<td><a href="${s[col.key]}" target="_blank">Ver PDF</a></td>` : '<td></td>';
            }
            return `<td>${val || ''}</td>`;
        }).join('');
        tbody.appendChild(tr);
    });
    
    console.log('✅ Tabla de aprobadas renderizada correctamente');
}

// FUNCIÓN MEJORADA PARA RENDERIZAR CARDS
// FUNCIÓN MEJORADA PARA RENDERIZAR CARDS
function renderSolicitudesEnContenedor(solicitudes, contenedorId, esJefe = false) {
    var cont = document.getElementById(contenedorId);
    const tpl = document.getElementById('card-pendiente-apb');
    
    if (!cont) {
        console.error('❌ Contenedor no encontrado:', contenedorId);
        return;
    }
    
    cont.innerHTML = '';
    
    if (solicitudes.length === 0) {
        cont.innerHTML = '<div class="col-12"><div class="alert alert-info">No hay solicitudes para mostrar</div></div>';
        return;
    }

    // esTecnicoSoloLectura: cuarto argumento
    var esTecnicoSoloLectura = arguments.length > 3 && arguments[3] === true;
    solicitudes.forEach(function(s, index) {
        let clone = tpl.content.cloneNode(true);
        // Llenar datos básicos
        clone.querySelector('.consecutivo_apb').textContent = s.ID || 'N/A';
        clone.querySelector('.fecha_apb').textContent = formatFecha(s['FECHA SOLICITUD']) || 'N/A';
        clone.querySelector('.nombreMaterial_apb').textContent = s['DESCRIPCION SERVICIO'] || 'Sin descripción';
        clone.querySelector('.codigo_apb').textContent = s.PROVEEDOR || 'N/A';
        clone.querySelector('.cantidades_apb').textContent = formatCurrency(s['VALOR COTIZACIÓN']) || 'N/A';
        clone.querySelector('.usuario_apb').textContent = s.SOLICITA || 'N/A';
        var jefaturaElement = clone.querySelector('.jefatura_apb');
        if (jefaturaElement) {
            jefaturaElement.textContent = s.JEFATURA || 'N/A';
        }
        // Configurar select de estado (solo para admin y jefe, nunca para técnico solo lectura)
        var estadoSelect = clone.querySelector('.estado-select');
        if (estadoSelect && (window.isAdmin || window.isJefeServicios)) {
            var estadoActual = s['ESTADO DE AUTORIZACION'] || '';
            estadoSelect.value = estadoActual;
            estadoSelect.onchange = function() {
                var nuevoEstado = this.value;
                var idSolicitud = s.ID;
                var solicitudGlobal = window.solicitudesData.find(x => x.ID == idSolicitud);
                var estadoActualGlobal = solicitudGlobal ? solicitudGlobal['ESTADO DE AUTORIZACION'] : estadoActual;
                if (nuevoEstado && nuevoEstado !== estadoActualGlobal) {
                    actualizarEstadoSolicitud(idSolicitud, nuevoEstado, estadoActualGlobal, this);
                }
            };
        } else if (estadoSelect) {
            estadoSelect.disabled = true;
            estadoSelect.style.background = '#f8f9fa';
        }
        // Configurar botones según rol
        var btnCotizaciones = clone.querySelector('.btn-cotizaciones');
        var btnEditar = clone.querySelector('.btn-editar');
        var btnDetalles = clone.querySelector('.btn-detalles');
        if (btnCotizaciones) {
            if (esJefe || window.isTecnicoServicios || esTecnicoSoloLectura) {
                btnCotizaciones.style.display = 'none';
            } else {
                btnCotizaciones.onclick = function() {
                    abrirCotizacion(s['PDF COTIZACION']);
                };
            }
        }
        if (btnEditar) {
            if (esJefe || window.isTecnicoServicios || esTecnicoSoloLectura) {
                btnEditar.style.display = 'none';
            } else if (window.isAdmin) {
                btnEditar.onclick = function() {
                    abrirModalEdicion(s);
                };
            }
        }
        if (btnDetalles) {
            if (esTecnicoSoloLectura) {
                btnDetalles.style.display = 'none';
            } else {
                btnDetalles.onclick = function() {
                    verDetalles(s);
                };
            }
        }
        // Ocultar contenedor de botones si es técnico solo lectura
        if (window.isTecnicoServicios || esTecnicoSoloLectura) {
            var botonesContainer = clone.querySelector('.botones');
            if (botonesContainer) {
                botonesContainer.style.display = 'none';
            }
        }
        cont.appendChild(clone);
    });
    
    console.log('✅ Contenedor', contenedorId, 'renderizado con', solicitudes.length, 'solicitudes, esJefe:', esJefe);
}
// ========== FUNCIONES DE ESTADO ==========

// Función para actualizar estado en la base de datos
// Función para actualizar estado en la base de datos - CORREGIDA
// Función para actualizar estado en la base de datos - MEJORADA
// ========== FUNCIONES DE ESTADO ==========

// Función para actualizar estado en la base de datos
function actualizarEstadoSolicitud(idSolicitud, nuevoEstado, estadoAnterior, selectElement) {
    console.log('🎯 actualizarEstadoSolicitud llamado:', {
        idSolicitud,
        nuevoEstado,
        estadoAnterior
    });
    
    if (!idSolicitud || !nuevoEstado) {
        console.error('❌ Datos no válidos para actualizar estado');
        mostrarMensaje('Error: Datos no válidos', 'error');
        return;
    }
    
    // Solo permitir los estados definidos
    var estadosPermitidos = ['Autorizado', 'Rechazado', 'Pospuesto', 'Sin autorización'];
    if (!estadosPermitidos.includes(nuevoEstado)) {
        mostrarMensaje('Estado no permitido', 'warning');
        if (selectElement && estadoAnterior) {
            selectElement.value = estadoAnterior;
        }
        return;
    }

    console.log('🔍 Verificando si necesita modal...');

    // Si el nuevo estado requiere observaciones
    if (nuevoEstado === 'Autorizado' || 
        (estadoAnterior === 'Autorizado' && nuevoEstado !== 'Autorizado' && estadosPermitidos.includes(nuevoEstado))) {
        
        console.log('📝 Mostrando modal de observaciones y criticidad');
        
        mostrarModalObservacionesCriticidad(function(observaciones, criticidad) {
            console.log('📨 Callback del modal recibido:', { observaciones, criticidad });
            
            if (!observaciones || !criticidad) {
                console.warn('⚠️ Observaciones o criticidad vacías');
                mostrarMensaje('Debe ingresar observaciones y seleccionar criticidad', 'warning');
                if (selectElement && estadoAnterior) {
                    selectElement.value = estadoAnterior;
                }
                return;
            }
            
            console.log('✅ Continuando con actualización con observaciones');
            ejecutarActualizacionEstado(idSolicitud, nuevoEstado, estadoAnterior, selectElement, observaciones, criticidad);
        });
        
    } else {
        console.log('🔄 Actualización simple sin observaciones');
        ejecutarActualizacionEstado(idSolicitud, nuevoEstado, estadoAnterior, selectElement);
    }
}

// Función para ejecutar la actualización de estado desde las cards
function ejecutarActualizacionEstado(idSolicitud, nuevoEstado, estadoAnterior, selectElement, observaciones, criticidad) {
    console.log('🔧 ejecutarActualizacionEstado llamado con:', {
        idSolicitud,
        nuevoEstado,
        estadoAnterior,
        observaciones,
        criticidad
    });
    
    // Validar que los parámetros no sean undefined
    observaciones = observaciones || '';
    criticidad = criticidad || '';
    
    // ✅ OBTENER EL NOMBRE DEL AUTORIZADOR
    var autorizador = '';
    
    // Intentar obtener del usuarioInfo global
    if (typeof usuarioInfo !== 'undefined' && usuarioInfo && usuarioInfo.nombreR) {
        autorizador = usuarioInfo.nombreR;
        console.log('📝 Nombre obtenido de usuarioInfo.nombreR:', autorizador);
    } 
    // Fallback a sessionStorage
    else if (sessionStorage.getItem('nombreUsuarioActual')) {
        autorizador = sessionStorage.getItem('nombreUsuarioActual');
        console.log('📝 Nombre obtenido de sessionStorage:', autorizador);
    }
    
    console.log('👤 Nombre final del autorizador:', autorizador);
    
    var tipoMensaje = 'info';
    var mensajeLoading = 'Actualizando estado...';
    
    if (nuevoEstado === 'Autorizado') {
        mensajeLoading = 'Aprobando solicitud...';
        tipoMensaje = 'info';
    } else if (nuevoEstado === 'Rechazado') {
        mensajeLoading = 'Rechazando solicitud...';
        tipoMensaje = 'warning';
    }
    
    if (typeof google !== 'undefined' && google.script && google.script.run) {
        if (selectElement) {
            selectElement.disabled = true;
            selectElement.style.background = '#f8f9fa';
        }
        mostrarMensaje(mensajeLoading, tipoMensaje);
        
        console.log('📤 Enviando a GAS:', {
            idSolicitud: idSolicitud,
            nuevoEstado: nuevoEstado,
            observaciones: observaciones,
            criticidad: criticidad,
            autorizador: autorizador
        });
        google.script.run
            .withSuccessHandler(function(result) {
                console.log('✅ Respuesta exitosa:', result);
                mostrarMensaje('¡Estado actualizado correctamente!', 'success');
                if (selectElement) {
                    selectElement.disabled = false;
                    selectElement.style.background = '';
                }
                // Recargar los datos para reflejar los cambios y mostrar fecha/hora
                cargarDatosIniciales();
            })
            .withFailureHandler(function(error) {
                console.error('❌ Error en actualización:', error);
                mostrarMensaje('Error al actualizar estado: ' + error, 'error');
                if (selectElement && estadoAnterior) {
                    selectElement.value = estadoAnterior;
                    selectElement.disabled = false;
                    selectElement.style.background = '';
                }
            })
            .actualizarEstado(idSolicitud, nuevoEstado, observaciones, criticidad, autorizador);
    } else {
        console.warn('Google Apps Script no disponible - simulando guardado');
        mostrarMensaje('Estado actualizado (simulación)', 'info');
        actualizarEstadoEnDatos(idSolicitud, nuevoEstado, observaciones, criticidad);
    }
}

// Función para actualizar datos locales
function actualizarEstadoEnDatos(idSolicitud, nuevoEstado, observaciones, criticidad) {
    console.log('🔄 Actualizando datos locales para ID:', idSolicitud, 'con:', {
        nuevoEstado,
        observaciones,
        criticidad
    });
    
    // Actualizar en los datos globales
    var solicitudIndex = window.solicitudesData.findIndex(function(s) {
        return s.ID == idSolicitud;
    });
    
    if (solicitudIndex !== -1) {
        window.solicitudesData[solicitudIndex]['ESTADO DE AUTORIZACION'] = nuevoEstado;
        if (observaciones) {
            window.solicitudesData[solicitudIndex]['OBSERVACIONES AUTORIZA'] = observaciones;
        }
        if (criticidad) {
            window.solicitudesData[solicitudIndex]['CRITICIDAD'] = criticidad;
        }
        console.log('✅ Datos locales actualizados (autorización):', window.solicitudesData[solicitudIndex]);
    } else {
        console.warn('⚠️ No se encontró la solicitud en datos locales con ID:', idSolicitud);
    }
}

// Función para mostrar el modal de observaciones y criticidad
function mostrarModalObservacionesCriticidad(callback) {
    console.log('🔄 Creando modal de observaciones y criticidad...');
    
    // Cerrar cualquier modal de observaciones existente
    var existingModal = document.getElementById('modalObsCrit');
    if (existingModal) {
        var modalInstance = bootstrap.Modal.getInstance(existingModal);
        if (modalInstance) {
            modalInstance.hide();
        }
        existingModal.remove();
    }
    
    // Crear el HTML del modal
    var modalHTML = `
        <div class="modal fade" id="modalObsCrit" tabindex="-1" aria-hidden="true" data-bs-backdrop="static" data-bs-keyboard="false">
            <div class="modal-dialog">
                <div class="modal-content">
                    <div class="modal-header bg-primary text-white">
                        <h5 class="modal-title">Observaciones y Criticidad</h5>
                        <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="Close"></button>
                    </div>
                    <div class="modal-body">
                        <div class="mb-3">
                            <label class="form-label">Observaciones <span class="text-danger">*</span></label>
                            <textarea id="obsInput" class="form-control" rows="3" placeholder="Ingrese las observaciones..." required></textarea>
                            <div class="invalid-feedback">Por favor ingrese las observaciones</div>
                        </div>
                        <div class="mb-3">
                            <label class="form-label">Criticidad <span class="text-danger">*</span></label>
                            <select id="criticidadInput" class="form-select" required>
                                <option value="">Seleccionar</option>
                                <option value="Alta">Alta</option>
                                <option value="Media">Media</option>
                                <option value="Baja">Baja</option>
                            </select>
                            <div class="invalid-feedback">Por favor seleccione la criticidad</div>
                        </div>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancelar</button>
                        <button type="button" class="btn btn-primary" id="btnGuardarObsCrit">Continuar</button>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    // Agregar el modal al body directamente
    var modalDiv = document.createElement('div');
    modalDiv.innerHTML = modalHTML;
    document.body.appendChild(modalDiv);
    
    var modalElement = document.getElementById('modalObsCrit');
    var modal = new bootstrap.Modal(modalElement);
    
    // Configurar eventos
    var obsInput = document.getElementById('obsInput');
    var criticidadInput = document.getElementById('criticidadInput');
    var btnGuardar = document.getElementById('btnGuardarObsCrit');
    function validarFormulario() {
        var esValido = true;
        
        if (!obsInput.value.trim()) {
            obsInput.classList.add('is-invalid');
            esValido = false;
        } else {
            obsInput.classList.remove('is-invalid');
        }
        
        if (!criticidadInput.value) {
            criticidadInput.classList.add('is-invalid');
            esValido = false;
        } else {
            criticidadInput.classList.remove('is-invalid');
        }
        
        return esValido;
    }
    
    // Evento para guardar
    btnGuardar.onclick = function() {
        console.log('💾 Botón continuar presionado');
        if (validarFormulario()) {
            var obs = obsInput.value.trim();
            var crit = criticidadInput.value;
            
            console.log('✅ Datos capturados:', { observaciones: obs, criticidad: crit });
            
            // Cerrar el modal
            modal.hide();
            
            // Limpiar después de un tiempo
            setTimeout(function() {
                if (modalElement && modalElement.parentNode) {
                    modalElement.parentNode.removeChild(modalElement);
                }
            }, 300);
            
            // Ejecutar callback
            callback(obs, crit);
        }
    };
    
    // Limpiar cuando se cierre el modal
    modalElement.addEventListener('hidden.bs.modal', function() {
        console.log('🔒 Modal de observaciones cerrado');
        setTimeout(function() {
            if (modalElement && modalElement.parentNode) {
                modalElement.parentNode.removeChild(modalElement);
            }
        }, 300);
    });
    
    // Mostrar el modal
    modal.show();
    console.log('✅ Modal de observaciones mostrado');
}

// ========== FUNCIÓN DE EDICIÓN COMPLETA ==========

function abrirModalEdicion(solicitud) {
    console.log('Abriendo modal de edición para:', solicitud.ID);
    
    // Limpiar cualquier estado modal previo
    limpiarEstadoModal();
    
    // Cerrar cualquier modal existente primero
    var modalExistente = document.getElementById('modalEdicion');
    if (modalExistente) {
        var modalInstance = bootstrap.Modal.getInstance(modalExistente);
        if (modalInstance) {
            modalInstance.hide();
        }
        setTimeout(function() {
            if (modalExistente.parentNode) {
                modalExistente.parentNode.removeChild(modalExistente);
            }
        }, 300);
    }
    // ...existing code...
    var modalHTML = `
        <div class="modal fade" id="modalEdicion" tabindex="-1" aria-hidden="true">
            <div class="modal-dialog modal-lg">
                <div class="modal-content">
                    <div class="modal-header bg-primary text-white">
                        <h5 class="modal-title">Editar Solicitud #${solicitud.ID || 'N/A'}</h5>
                        <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal" onclick="cerrarModalEdicion()"></button>
                    </div>
                    <div class="modal-body">
                        <form id="formEdicion">
                            <div class="row">
                                <div class="col-md-6 mb-3">
                                    <label class="form-label"><strong>ID</strong></label>
                                    <input type="text" class="form-control" value="${solicitud.ID || ''}" disabled>
                                    <small class="text-muted">El ID no se puede modificar</small>
                                </div>
                                <div class="col-md-6 mb-3">
                                    <label class="form-label"><strong>Fecha Solicitud</strong></label>
                                    <input type="text" class="form-control" value="${formatFecha(solicitud['FECHA SOLICITUD']) || ''}" disabled>
                                </div>
                            </div>
                            <div class="row">
                                <div class="col-md-6 mb-3">
                                    <label class="form-label"><strong>Solicitante *</strong></label>
                                    <input type="text" class="form-control" name="SOLICITA" value="${solicitud.SOLICITA || ''}" required>
                                </div>
                            </div>
                            <div class="row">
                                <div class="col-md-6 mb-3">
                                    <label class="form-label"><strong>Jefatura *</strong></label>
                                    <input type="text" class="form-control" name="JEFATURA" value="${solicitud.JEFATURA || ''}" required>
                                </div>
                                <div class="col-md-6 mb-3">
                                    <label class="form-label"><strong>Proveedor *</strong></label>
                                    <input type="text" class="form-control" name="PROVEEDOR" value="${solicitud.PROVEEDOR || ''}" required>
                                </div>
                            </div>
                            <div class="row">
                                <div class="col-md-6 mb-3">
                                    <label class="form-label"><strong>N° Acreedor</strong></label>
                                    <input type="text" class="form-control" name="N° ACREEDOR" value="${solicitud['N° ACREEDOR'] || ''}">
                                </div>
                                <div class="col-md-6 mb-3">
                                    <label class="form-label"><strong>Valor Cotización *</strong></label>
                                    <input type="text" class="form-control" name="VALOR COTIZACIÓN" value="${solicitud['VALOR COTIZACIÓN'] || ''}" required>
                                </div>
                            </div>
                            <div class="mb-3">
                                <label class="form-label"><strong>Descripción del Servicio *</strong></label>
                                <textarea class="form-control" name="DESCRIPCION SERVICIO" rows="3" required>${solicitud['DESCRIPCION SERVICIO'] || ''}</textarea>
                            </div>
                            <div class="mb-3">
                                <label class="form-label"><strong>Imputación *</strong></label>
                                <input type="text" class="form-control" name="IMPUTACION" value="${solicitud.IMPUTACION || ''}" required>
                            </div>
                            <div class="mb-3">
                                <label class="form-label"><strong>Criticidad</strong></label>
                                <input type="text" class="form-control" name="CRITICIDAD" value="${solicitud.CRITICIDAD || ''}" readonly>
                            </div>
                            <div class="mb-3">
                                <label class="form-label"><strong>Quién autorizó</strong></label>
                                <input type="text" class="form-control" name="COORDINADOR QUE AUTORIZA" value="${solicitud['COORDINADOR QUE AUTORIZA'] || ''}" readonly>
                            </div>
                            ${window.isAdmin ? `
                            <div class="row">
                                <div class="col-md-4 mb-3">
                                    <label class="form-label"><strong>SOLPED</strong></label>
                                    <input type="text" class="form-control" name="SOLPED" value="${solicitud['SOLPED'] || ''}">
                                </div>
                                <div class="col-md-4 mb-3">
                                    <label class="form-label"><strong>Orden de compra</strong></label>
                                    <input type="text" class="form-control" name="ODEN DE COMPRA" value="${solicitud['ODEN DE COMPRA'] || ''}">
                                </div>
                                <div class="col-md-4 mb-3">
                                    <label class="form-label"><strong>Estado de la Orden</strong></label>
                                    <select class="form-select" name="ESTADO DE LA ORDEN" id="estadoSelect">
                                        <option value="">Seleccionar estado</option>
                                        <option value="Liberado" ${solicitud['ESTADO DE LA ORDEN'] === 'Liberado' ? 'selected' : ''}>Liberado</option>
                                        <option value="Sin liberar" ${solicitud['ESTADO DE LA ORDEN'] === 'Sin liberar' ? 'selected' : ''}>Sin liberar</option>
                                        <option value="Contrato marco" ${solicitud['ESTADO DE LA ORDEN'] === 'Contrato marco' ? 'selected' : ''}>Contrato marco</option>
                                        <option value="Pendiente" ${solicitud['ESTADO DE LA ORDEN'] === 'Pendiente' ? 'selected' : ''}>Pendiente</option>
                                        <option value="Rechazado" ${solicitud['ESTADO DE LA ORDEN'] === 'Rechazado' ? 'selected' : ''}>Rechazado</option>
                                    </select>
                                </div>
                            </div>
                            ` : `
                            <div class="mb-3">
                                <label class="form-label"><strong>Estado de la Orden</strong></label>
                                <input type="text" class="form-control" name="ESTADO DE LA ORDEN" value="${solicitud['ESTADO DE LA ORDEN'] || ''}" readonly>
                            </div>
                            `}
                            <div class="mb-3">
                                <label class="form-label"><strong>URL PDF Cotización</strong></label>
                                <input type="url" class="form-control" name="PDF COTIZACION" value="${solicitud['PDF COTIZACION'] || ''}">
                            </div>
                            <!-- Campos ocultos para observaciones y criticidad -->
                            <input type="hidden" name="OBSERVACIONES AUTORIZA" id="hiddenObservaciones" value="${solicitud['OBSERVACIONES AUTORIZA'] || ''}">
                        </form>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal" onclick="cerrarModalEdicion()">Cancelar</button>
                        <button type="button" class="btn btn-primary" id="btnGuardarEdicion" onclick="guardarEdicion('${solicitud.ID}')">
                            <i class="bi bi-check-lg"></i> Guardar Cambios
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    // Agregar el modal al body directamente
    var modalDiv = document.createElement('div');
    modalDiv.innerHTML = modalHTML;
    document.body.appendChild(modalDiv);
    
    var modalElement = document.getElementById('modalEdicion');
    var modal = new bootstrap.Modal(modalElement);
    
    // Configurar evento para limpiar cuando se cierre el modal
    modalElement.addEventListener('hidden.bs.modal', function() {
        console.log('🔒 Modal cerrado, limpiando...');
        setTimeout(function() {
            cerrarModalEdicion();
        }, 300);
    });
    
    // Configurar el evento change del estado
    setTimeout(function() {
        var estadoSelect = document.getElementById('estadoSelect');
        var hiddenObservaciones = document.getElementById('hiddenObservaciones');
        var hiddenCriticidad = document.getElementById('hiddenCriticidad');
        
        if (estadoSelect) {
            estadoSelect.addEventListener('change', function() {
                var nuevoEstado = this.value;
                var estadosPermitidos = ['Autorizado', 'Rechazado', 'Pospuesto', 'Sin autorización'];
                
                console.log('🔄 Cambio de estado detectado:', {
                    anterior: estadoAnterior,
                    nuevo: nuevoEstado
                });
                
                // Solo mostrar modal si es cambio DESDE Autorizado hacia otro estado
                if (estadoAnterior === 'Autorizado' && nuevoEstado !== 'Autorizado' && estadosPermitidos.includes(nuevoEstado)) {
                    console.log('📝 Mostrando modal de observaciones por cambio de estado');
                    
                    mostrarModalObservacionesCriticidad(function(observaciones, criticidad) {
                        if (!observaciones || !criticidad) {
                            mostrarMensaje('Debe ingresar observaciones y seleccionar criticidad', 'warning');
                            estadoSelect.value = estadoAnterior;
                            return;
                        }
                        
                        console.log('✅ Observaciones recibidas:', { observaciones, criticidad });
                        
                        // Guardar en campos ocultos
                        if (hiddenObservaciones) hiddenObservaciones.value = observaciones;
                        if (hiddenCriticidad) hiddenCriticidad.value = criticidad;
                        
                        mostrarMensaje('Observaciones guardadas. Ahora puede guardar los cambios completos.', 'success');
                        
                        // Actualizar el estado anterior
                        estadoAnterior = nuevoEstado;
                    });
                } else {
                    // Si no requiere observaciones, limpiar los campos
                    if (hiddenObservaciones) hiddenObservaciones.value = '';
                    if (hiddenCriticidad) hiddenCriticidad.value = '';
                    
                    // Actualizar el estado anterior
                    estadoAnterior = nuevoEstado;
                }
            });
        }
    }, 500);
    
    // Mostrar el modal
    modal.show();
    console.log('✅ Modal de edición mostrado');
}

function guardarEdicion(idSolicitud) {
    console.log('🔵 Iniciando guardado para ID:', idSolicitud);
    
    var form = document.getElementById('formEdicion');
    if (!form) {
        console.error('❌ No se encontró el formulario de edición');
        mostrarMensaje('Error: No se puede encontrar el formulario', 'error');
        return;
    }
    
    
    if (!form.checkValidity()) {
        console.log('⚠️ Formulario no válido');
        form.reportValidity();
        return;
    }
    
    // Deshabilitar el botón de guardar para evitar múltiples clics
    var btnGuardar = document.getElementById('btnGuardarEdicion');
    var originalText = btnGuardar ? btnGuardar.innerHTML : '';
    
    if (btnGuardar) {
        btnGuardar.disabled = true;
        btnGuardar.innerHTML = '<i class="bi bi-hourglass-split"></i> Guardando...';
    }
    
    // Recoger datos del formulario
    var formData = new FormData(form);
    var datosActualizados = {};
    
    for (var [key, value] of formData.entries()) {
        if (value !== '') {
            datosActualizados[key] = value;
        }
    }
    
    console.log('📦 Datos a actualizar:', datosActualizados);
    
    // Verificar si necesitamos agregar observaciones y criticidad
    var estadoActual = datosActualizados['ESTADO DE LA ORDEN']
    var estadosPermitidos = ['Autorizado', 'Rechazado', 'Pospuesto', 'Sin autorización'];
    
    // Si el estado actual es Autorizado, asegurarnos de tener observaciones, criticidad y el nombre del autorizador
    if (estadoActual === 'Autorizado') {
        // Obtener el nombre del autorizador
        var nombreAprobador = '';
        
        if (typeof usuarioInfo !== 'undefined' && usuarioInfo && usuarioInfo.nombreR) {
            nombreAprobador = usuarioInfo.nombreR;
        } else {
            nombreAprobador = sessionStorage.getItem('nombreUsuarioActual') || '';
        }
        
        if (!datosActualizados['OBSERVACIONES AUTORIZA'] || !datosActualizados['CRITICIDAD']) {
            console.log('📝 Estado es Autorizado, mostrando modal para observaciones');
            mostrarModalObservacionesCriticidad(function(observaciones, criticidad) {
                if (!observaciones || !criticidad) {
                    mostrarMensaje('Para el estado Autorizado debe ingresar observaciones y criticidad', 'warning');
                    // Rehabilitar el botón
                    if (btnGuardar) {
                        btnGuardar.disabled = false;
                        btnGuardar.innerHTML = originalText;
                    }
                    return;
                }
                // Agregar las observaciones y criticidad a los datos
                datosActualizados['OBSERVACIONES AUTORIZA'] = observaciones;
                datosActualizados['CRITICIDAD'] = criticidad;
                // Guardar el usuario que autoriza
                if (nombreAprobador) {
                    datosActualizados['COORDINADOR QUE AUTORIZA'] = nombreAprobador;
                }
                console.log('✅ Con observaciones:', datosActualizados);
                guardarEdicionFinal(idSolicitud, datosActualizados, btnGuardar, originalText);
            });
            return;
        } else {
            // Guardar el usuario que autoriza si no estaba
            if (nombreAprobador) {
                datosActualizados['COORDINADOR QUE AUTORIZA'] = nombreAprobador;
            }
        }
    }
    // Si no necesita observaciones adicionales, guardar directamente
    guardarEdicionFinal(idSolicitud, datosActualizados, btnGuardar, originalText);
}

function guardarEdicionFinal(idSolicitud, datosActualizados, btnGuardar, originalText) {
    console.log('💾 Ejecutando guardado final para:', idSolicitud);
    
    // Obtener el nombre del autorizador
    var nombreAprobador = '';
    
    if (typeof usuarioInfo !== 'undefined' && usuarioInfo && usuarioInfo.nombreR) {
        nombreAprobador = usuarioInfo.nombreR;
        console.log('📝 Nombre obtenido de usuarioInfo.nombreR:', nombreAprobador);
    } else {
        nombreAprobador = sessionStorage.getItem('nombreUsuarioActual') || '';
        console.log('📝 Nombre obtenido de sessionStorage:', nombreAprobador);
    }
    
    console.log('📝 Nombre del autorizador obtenido:', nombreAprobador);
    
    if (typeof google !== 'undefined' && google.script && google.script.run) {
        console.log('📤 Enviando datos a Google Apps Script');
        
        google.script.run
            .withSuccessHandler(function(result) {
                console.log('✅ Edición guardada exitosamente:', result);
                mostrarMensaje('Cambios guardados correctamente', 'success');
                
                // Rehabilitar el botón
                if (btnGuardar) {
                    btnGuardar.disabled = false;
                    btnGuardar.innerHTML = originalText;
                }
                
                // Cerrar el modal y limpiar correctamente
                cerrarModalEdicion();
                
                // Recargar datos después de un tiempo
                setTimeout(function() {
                    cargarDatosIniciales();
                }, 1500);
            })
            .withFailureHandler(function(error) {
                console.error('❌ Error al guardar edición:', error);
                mostrarMensaje('Error al guardar cambios: ' + error, 'error');
                
                // Rehabilitar el botón en caso de error
                if (btnGuardar) {
                    btnGuardar.disabled = false;
                    btnGuardar.innerHTML = originalText;
                }
            })
            .actualizarSolicitudCompleta(idSolicitud, datosActualizados, nombreAprobador);
    } else {
        console.error('❌ Google Apps Script no disponible');
        mostrarMensaje('Error: No se puede conectar con el servidor', 'error');
        
        // Rehabilitar el botón
        if (btnGuardar) {
            btnGuardar.disabled = false;
            btnGuardar.innerHTML = originalText;
        }
    }
}

// Función para cerrar el modal de edición correctamente
function cerrarModalEdicion() {
    var modalElement = document.getElementById('modalEdicion');
    if (modalElement) {
        var modal = bootstrap.Modal.getInstance(modalElement);
        if (modal) {
            modal.hide();
        }
        
        // Limpiar el backdrop y restaurar el body
        setTimeout(function() {
            // Remover el backdrop de Bootstrap
            var backdrops = document.querySelectorAll('.modal-backdrop');
            backdrops.forEach(function(backdrop) {
                backdrop.remove();
            });
            
            // Restaurar las clases del body
            document.body.classList.remove('modal-open');
            document.body.style.overflow = '';
            document.body.style.paddingRight = '';
            
            // Remover el modal del DOM
            if (modalElement.parentNode) {
                modalElement.parentNode.removeChild(modalElement);
            }
        }, 300);
    } else {
        // Si no encuentra el modal, limpiar manualmente el estado
        limpiarEstadoModal();
    }
}

// Función para limpiar el estado modal del body
function limpiarEstadoModal() {
    // Remover todos los backdrops
    var backdrops = document.querySelectorAll('.modal-backdrop');
    backdrops.forEach(function(backdrop) {
        backdrop.remove();
    });
    
    // Restaurar el body
    document.body.classList.remove('modal-open');
    document.body.style.overflow = '';
    document.body.style.paddingRight = '';
    
    // Remover cualquier modal que pueda estar abierto
    var modals = document.querySelectorAll('.modal');
    modals.forEach(function(modal) {
        if (modal.style.display === 'block' || modal.classList.contains('show')) {
            modal.style.display = 'none';
            modal.classList.remove('show');
        }
    });
}

// ========== FUNCIONES AUXILIARES ==========
function formatFecha(fechaStr) {
    if (!fechaStr) return '';
    try {
        var fecha = new Date(fechaStr);
        if (isNaN(fecha.getTime())) return fechaStr;
        return fecha.toLocaleDateString('es-ES', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit'
        });
    } catch (e) {
        return fechaStr;
    }
}

function formatCurrency(valor) {
    if (!valor) return '';
    try {
        var valorLimpio = String(valor).replace(/[^\d.,]/g, '').replace(',', '.');
        var numero = parseFloat(valorLimpio);
        if (isNaN(numero)) return valor;
        return new Intl.NumberFormat('es-CO', {
            style: 'currency',
            currency: 'COP',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0
        }).format(numero);
    } catch (e) {
        return valor;
    }
}

function abrirCotizacion(urlPdf) {
    if (urlPdf && urlPdf.startsWith('http')) {
        window.open(urlPdf, '_blank');
    } else {
        mostrarMensaje('No hay documento de cotización disponible', 'warning');
    }
}

function verDetalles(solicitud) {
    var detallesHTML = `
        <div class="modal fade" id="detallesModal" tabindex="-1">
            <div class="modal-dialog modal-lg">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title">Detalles de Solicitud #${solicitud.ID || 'N/A'}</h5>
                        <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                    </div>
                    <div class="modal-body">
                        <div class="row">
                            <div class="col-md-6">
                                <p><strong>ID:</strong> ${solicitud.ID || 'N/A'}</p>
                                <p><strong>Fecha:</strong> ${formatFecha(solicitud['FECHA SOLICITUD']) || 'N/A'}</p>
                                <p><strong>Solicitante:</strong> ${solicitud.SOLICITA || 'N/A'}</p>
                                <p><strong>Jefatura:</strong> ${solicitud.JEFATURA || 'N/A'}</p>
                                <p><strong>Imputación:</strong> ${solicitud.IMPUTACION || 'N/A'}</p>
                            </div>
                            <div class="col-md-6">
                                <p><strong>Proveedor:</strong> ${solicitud.PROVEEDOR || 'N/A'}</p>
                                <p><strong>N° Acreedor:</strong> ${solicitud['N° ACREEDOR'] || 'N/A'}</p>
                                <p><strong>Valor:</strong> ${formatCurrency(solicitud['VALOR COTIZACIÓN']) || 'N/A'}</p>
                               <p><strong>Estado de la Orden:</strong> ${solicitud['ESTADO DE LA ORDEN'] || 'N/A'}</p>
                                <p><strong>Criticidad:</strong> ${solicitud.CRITICIDAD || 'N/A'}</p>
                                ${(solicitud.ESTADO === 'Autorizado' && solicitud['COORDINADOR QUE AUTORIZA']) ? `<p><strong>Quién autorizó:</strong> ${solicitud['COORDINADOR QUE AUTORIZA']}</p>` : ''}
                            </div>
                        </div>
                        <div class="row mt-3">
                            <div class="col-12">
                                <p><strong>Descripción:</strong></p>
                                <div class="border p-2 rounded bg-light">
                                    ${solicitud['DESCRIPCION SERVICIO'] || 'Sin descripción'}
                                </div>
                            </div>
                        </div>
                        ${solicitud['PDF COTIZACION'] ? `
                        <div class="row mt-3">
                            <div class="col-12">
                                <p><strong>Documento:</strong></p>
                                <a href="${solicitud['PDF COTIZACION']}" target="_blank" class="btn btn-outline-primary btn-sm">
                                    <i class="bi bi-file-earmark-pdf"></i> Ver Cotización
                                </a>
                            </div>
                        </div>
                        ` : ''}
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cerrar</button>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    var modalContainer = document.getElementById('modalContainer');
    if (!modalContainer) {
        modalContainer = document.createElement('div');
        modalContainer.id = 'modalContainer';
        document.body.appendChild(modalContainer);
    }
    modalContainer.innerHTML = detallesHTML;
    
    var modal = new bootstrap.Modal(document.getElementById('detallesModal'));
    modal.show();
}

function mostrarMensaje(mensaje, tipo) {
    if (typeof Swal !== 'undefined') {
        const Toast = Swal.mixin({
            toast: true,
            position: 'top-end',
            showConfirmButton: false,
            timer: 3000,
            timerProgressBar: true,
        });
        
        Toast.fire({
            icon: tipo,
            title: mensaje
        });
    } else {
        alert(mensaje);
    }
}





