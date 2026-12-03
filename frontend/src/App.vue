<script setup>
import { computed, onUnmounted, ref, watch } from 'vue';
import { apiRequest } from './lib/api.js';
import TareaCard from './components/TareaCard.vue';
import TareaForm from './components/TareaForm.vue';

const claveIngresada = ref('');
const claveActiva = ref('');
const entrando = ref(false);
const accesoError = ref('');
const tareas = ref([]);
const estadisticas = ref({ total: 0, pendientes: 0, en_proceso: 0, completadas: 0, vencidas: 0 });
const cargando = ref(false);
const trabajando = ref(false);
const aviso = ref('');
const error = ref('');
const busqueda = ref('');
const filtroEstado = ref('');
const filtroPrioridad = ref('');
const mostrarModal = ref(false);
const tareaEditando = ref(null);
let searchTimer;
let toastTimer;
let requestNumber = 0;

const autenticado = computed(() => Boolean(claveActiva.value));
const porcentaje = computed(() => estadisticas.value.total
  ? Math.round(estadisticas.value.completadas / estadisticas.value.total * 100)
  : 0);
const fechaHoy = new Intl.DateTimeFormat('es-EC', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date());

async function ingresar() {
  accesoError.value = '';
  entrando.value = true;
  try {
    const clave = claveIngresada.value.trim();
    await apiRequest('/api/auth/verificar', { key: clave });
    claveActiva.value = clave;
    claveIngresada.value = '';
    await cargarDatos();
  } catch (e) {
    accesoError.value = e.message;
    claveActiva.value = '';
  } finally {
    entrando.value = false;
  }
}

async function cargarTareas() {
  if (!autenticado.value) return;
  const requestId = ++requestNumber;
  cargando.value = true;
  try {
    const params = new URLSearchParams();
    if (busqueda.value.trim()) params.set('buscar', busqueda.value.trim());
    if (filtroEstado.value) params.set('estado', filtroEstado.value);
    if (filtroPrioridad.value) params.set('prioridad', filtroPrioridad.value);
    const query = params.toString();
    const { data } = await apiRequest(`/api/tareas${query ? `?${query}` : ''}`, { key: claveActiva.value });
    if (requestId === requestNumber) {
      tareas.value = data;
      error.value = '';
    }
  } catch (e) {
    if (requestId === requestNumber) error.value = e.message;
  } finally {
    if (requestId === requestNumber) cargando.value = false;
  }
}

async function cargarEstadisticas() {
  const response = await apiRequest('/api/estadisticas', { key: claveActiva.value });
  estadisticas.value = response.data;
}

async function cargarDatos() {
  try {
    await Promise.all([cargarTareas(), cargarEstadisticas()]);
  } catch (e) {
    error.value = e.message;
  }
}

watch([busqueda, filtroEstado, filtroPrioridad], () => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(cargarTareas, 280);
});

function nuevaTarea() {
  error.value = '';
  tareaEditando.value = null;
  mostrarModal.value = true;
}
function editarTarea(tarea) {
  error.value = '';
  tareaEditando.value = tarea;
  mostrarModal.value = true;
}
function cerrarModal() {
  if (!trabajando.value) mostrarModal.value = false;
}
function notificar(mensaje) {
  aviso.value = mensaje;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { aviso.value = ''; }, 4000);
}

async function guardarTarea(data) {
  trabajando.value = true;
  error.value = '';
  try {
    const editando = tareaEditando.value;
    await apiRequest(editando ? `/api/tareas/${editando.id}` : '/api/tareas', {
      key: claveActiva.value,
      method: editando ? 'PUT' : 'POST',
      body: data
    });
    mostrarModal.value = false;
    notificar(editando ? 'La tarea se actualizó correctamente.' : 'La tarea se agregó correctamente.');
    await cargarDatos();
  } catch (e) {
    error.value = e.message;
  } finally {
    trabajando.value = false;
  }
}

async function alternarTarea(tarea) {
  trabajando.value = true;
  try {
    const estado = tarea.estado === 'completada' ? 'pendiente' : 'completada';
    await apiRequest(`/api/tareas/${tarea.id}/estado`, {
      key: claveActiva.value, method: 'PATCH', body: { estado }
    });
    notificar(estado === 'completada' ? '¡Una tarea más completada!' : 'Tarea marcada como pendiente.');
    await cargarDatos();
  } catch (e) { error.value = e.message; }
  finally { trabajando.value = false; }
}

async function eliminarTarea(tarea) {
  if (!window.confirm(`¿Eliminar la tarea “${tarea.titulo}”? Esta acción no se puede deshacer.`)) return;
  trabajando.value = true;
  try {
    await apiRequest(`/api/tareas/${tarea.id}`, { key: claveActiva.value, method: 'DELETE' });
    notificar('Tarea eliminada.');
    await cargarDatos();
  } catch (e) { error.value = e.message; }
  finally { trabajando.value = false; }
}

function salir() {
  claveActiva.value = '';
  claveIngresada.value = '';
  tareas.value = [];
  busqueda.value = '';
  filtroEstado.value = '';
  filtroPrioridad.value = '';
  estadisticas.value = { total: 0, pendientes: 0, en_proceso: 0, completadas: 0, vencidas: 0 };
}

function irAArriba() { window.scrollTo({ top: 0, behavior: 'smooth' }); }
function irATareas() { document.getElementById('mis-tareas')?.scrollIntoView({ behavior: 'smooth' }); }
onUnmounted(() => { clearTimeout(searchTimer); clearTimeout(toastTimer); });
</script>

<template>
  <div v-if="!autenticado" class="login-page">
    <div class="login-side">
      <div class="brand brand--light"><span class="brand-mark">C<span>✓</span></span><span>campus<span class="brand-bold">flow</span><small>GESTIÓN ACADÉMICA</small></span></div>
      <div class="login-side__content">
        <span class="login-chip">TU ESPACIO DE ESTUDIO</span>
        <h1>Organiza tus tareas.<br /><em>Avanza a tu ritmo.</em></h1>
        <p>Un solo lugar para planificar tus actividades, dar seguimiento a tus pendientes y celebrar cada objetivo cumplido.</p>
        <div class="login-features">
          <div><span>✓</span> Control de actividades</div>
          <div><span>✓</span> Prioridades y fechas</div>
          <div><span>✓</span> Progreso en tiempo real</div>
        </div>
      </div>
      <p class="login-bottom">PROYECTO ACADÉMICO · APLICACIONES WEB</p>
      <div class="login-decoration login-decoration--one"></div>
      <div class="login-decoration login-decoration--two"></div>
    </div>
    <div class="login-main">
      <div class="login-box">
        <div class="login-hello">👋</div>
        <span class="eyebrow">BIENVENIDO DE NUEVO</span>
        <h2>Ingresa a tu espacio</h2>
        <p>Para proteger los datos, utiliza la clave de acceso configurada por el administrador del proyecto.</p>
        <form @submit.prevent="ingresar" class="login-form">
          <label for="access-key">Clave de acceso</label>
          <input id="access-key" v-model="claveIngresada" type="password" minlength="12" autocomplete="off" placeholder="Escribe tu clave" required />
          <p v-if="accesoError" class="message message--error" role="alert">{{ accesoError }}</p>
          <button class="btn btn--primary btn--full" type="submit" :disabled="entrando">{{ entrando ? 'Verificando...' : 'Ingresar al panel' }} <span>→</span></button>
        </form>
        <div class="login-hint"><span>🔒</span> La clave no se guarda en el navegador. Al salir se borrará de esta sesión.</div>
      </div>
      <p class="login-credit">CampusFlow © 2026 · Proyecto desarrollado por Sebastián Arteaga</p>
    </div>
  </div>

  <div v-else class="app-shell">
    <aside class="sidebar">
      <div class="brand"><span class="brand-mark">C<span>✓</span></span><span>campus<span class="brand-bold">flow</span><small>GESTIÓN ACADÉMICA</small></span></div>
      <p class="sidebar-caption">ESPACIO PERSONAL</p>
      <nav class="side-nav" aria-label="Navegación principal">
        <button class="side-nav__item side-nav__item--active" type="button" @click="irAArriba"><span>◫</span> Resumen general</button>
        <button class="side-nav__item" type="button" @click="irATareas"><span>▤</span> Mis tareas</button>
        <button class="side-nav__item" type="button" @click="nuevaTarea"><span>＋</span> Nueva actividad</button>
      </nav>
      <div class="sidebar-note">
        <span class="sidebar-note__icon">✦</span>
        <strong>Un paso a la vez</strong>
        <p>Organizar tus pendientes es el primer paso para cumplir tus metas.</p>
      </div>
      <button class="sidebar-logout" type="button" @click="salir">↪ <span>Cerrar sesión</span></button>
      <span class="sidebar-footer">CampusFlow · Versión 1.0</span>
    </aside>

    <div class="app-main">
      <header class="topbar">
        <span class="breadcrumbs">Espacio personal <span>/</span> <strong>Panel general</strong></span>
        <div class="topbar-right"><span class="online-dot"></span> Proyecto activo <div class="avatar" aria-label="Sebastián Arteaga">SA</div></div>
      </header>

      <main class="dashboard">
        <div class="welcome-heading">
          <div><p class="eyebrow">PANEL DE ACTIVIDADES</p><h1>Hola, ¡bienvenido! <span>👋</span></h1><p class="muted">Este es el resumen de tus actividades académicas.</p></div>
          <span class="date-badge">{{ fechaHoy }}</span>
        </div>

        <section class="hero-panel" aria-label="Resumen del progreso">
          <div class="hero-panel__content">
            <span class="hero-label">TU PROGRESO ACADÉMICO</span>
            <h2>Todo comienza<br />con una buena organización.</h2>
            <p>Lleva el control de tus tareas, mantente al día y cumple cada objetivo.</p>
            <button class="btn btn--white" type="button" @click="nuevaTarea">＋ Agregar nueva tarea</button>
          </div>
          <div class="progress-visual">
            <div class="progress-ring" :style="{ '--progress': `${porcentaje}%` }"><div><strong>{{ porcentaje }}%</strong><span>completado</span></div></div>
            <span class="progress-caption">{{ estadisticas.completadas }} de {{ estadisticas.total }} tareas listas</span>
          </div>
          <div class="hero-decor hero-decor--first"></div><div class="hero-decor hero-decor--second"></div>
        </section>

        <div class="section-title"><div><h2>Resumen de actividades</h2><p>Así va tu progreso hasta el momento</p></div></div>
        <section class="stats-grid" aria-label="Estadísticas de tareas">
          <div class="stat-card"><span class="stat-icon stat-icon--blue">◫</span><p>Total de tareas</p><strong>{{ estadisticas.total }}</strong><span class="stat-foot">Actividades registradas</span></div>
          <div class="stat-card"><span class="stat-icon stat-icon--orange">◷</span><p>Pendientes</p><strong>{{ estadisticas.pendientes }}</strong><span class="stat-foot">Por realizar</span></div>
          <div class="stat-card"><span class="stat-icon stat-icon--purple">↗</span><p>En progreso</p><strong>{{ estadisticas.en_proceso }}</strong><span class="stat-foot">Actividades en curso</span></div>
          <div class="stat-card"><span class="stat-icon stat-icon--green">✓</span><p>Completadas</p><strong>{{ estadisticas.completadas }}</strong><span class="stat-foot">Objetivos cumplidos</span></div>
        </section>

        <section class="tasks-section" id="mis-tareas">
          <div class="section-title section-title--tasks"><div><h2>Mis tareas <span class="task-count">{{ tareas.length }}</span></h2><p>Consulta y administra tus actividades</p></div><button class="btn btn--primary" type="button" @click="nuevaTarea">＋ Nueva tarea</button></div>
          <div v-if="estadisticas.vencidas > 0" class="overdue-note">⚠ Tienes {{ estadisticas.vencidas }} {{ estadisticas.vencidas === 1 ? 'tarea vencida' : 'tareas vencidas' }} sin completar.</div>
          <div class="filter-bar">
            <div class="search-box"><svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></svg><input v-model="busqueda" type="search" aria-label="Buscar tarea" placeholder="Buscar tareas o materias..." /></div>
            <select v-model="filtroEstado" aria-label="Filtrar por estado"><option value="">Todos los estados</option><option value="pendiente">Pendientes</option><option value="en_proceso">En progreso</option><option value="completada">Completadas</option></select>
            <select v-model="filtroPrioridad" aria-label="Filtrar por prioridad"><option value="">Todas las prioridades</option><option value="alta">Prioridad alta</option><option value="media">Prioridad media</option><option value="baja">Prioridad baja</option></select>
          </div>
          <p v-if="error" class="message message--error" role="alert">{{ error }} <button type="button" @click="cargarDatos">Reintentar</button></p>
          <div v-if="cargando" class="empty-state"><span class="loading-circle"></span><h3>Cargando tus tareas...</h3><p>Estamos consultando tus actividades.</p></div>
          <div v-else-if="tareas.length" class="tasks-grid">
            <TareaCard v-for="tarea in tareas" :key="tarea.id" :tarea="tarea" :ocupada="trabajando" @edit="editarTarea" @delete="eliminarTarea" @toggle="alternarTarea" />
          </div>
          <div v-else class="empty-state"><span class="empty-illustration">▤</span><h3>Aquí todavía no hay tareas</h3><p>{{ busqueda || filtroEstado || filtroPrioridad ? 'No encontramos resultados con esos filtros.' : 'Comienza creando tu primera actividad académica.' }}</p><button class="btn btn--outline" type="button" @click="busqueda=''; filtroEstado=''; filtroPrioridad=''; nuevaTarea()">＋ Crear una tarea</button></div>
        </section>
        <footer class="main-footer">CampusFlow © 2026 <span>Desarrollado por Sebastián Arteaga · Aplicaciones Web U4</span></footer>
      </main>
    </div>
    <div v-if="aviso" class="toast" role="status"><span>✓</span> {{ aviso }}</div>
    <TareaForm v-if="mostrarModal" :initial="tareaEditando" :saving="trabajando" :error="error" @save="guardarTarea" @cancel="cerrarModal" />
  </div>
</template>
