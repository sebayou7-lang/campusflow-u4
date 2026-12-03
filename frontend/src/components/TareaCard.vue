<script setup>
import { computed } from 'vue';

const props = defineProps({ tarea: { type: Object, required: true }, ocupada: Boolean });
const emit = defineEmits(['edit', 'delete', 'toggle']);

const estado = computed(() => ({
  pendiente: 'Pendiente', en_proceso: 'En progreso', completada: 'Completada'
})[props.tarea.estado] || 'Pendiente');
const prioridad = computed(() => ({ alta: 'Alta prioridad', media: 'Prioridad media', baja: 'Prioridad baja' })[props.tarea.prioridad]);
const fecha = computed(() => props.tarea.fecha_limite
  ? new Date(`${props.tarea.fecha_limite}T12:00:00`).toLocaleDateString('es-EC', { day: 'numeric', month: 'short', year: 'numeric' })
  : 'Sin fecha límite');
const vencida = computed(() => {
  if (!props.tarea.fecha_limite || props.tarea.estado === 'completada') return false;
  const today = new Date();
  const localToday = [today.getFullYear(), String(today.getMonth() + 1).padStart(2, '0'), String(today.getDate()).padStart(2, '0')].join('-');
  return props.tarea.fecha_limite < localToday;
});
</script>

<template>
  <article class="task-card" :class="{ 'task-card--done': tarea.estado === 'completada' }">
    <div class="task-card__head">
      <span class="subject-pill">{{ tarea.materia }}</span>
      <span class="priority" :class="`priority--${tarea.prioridad}`"><i></i>{{ prioridad }}</span>
    </div>
    <h3 class="task-card__title">{{ tarea.titulo }}</h3>
    <p class="task-card__description">{{ tarea.descripcion || 'Sin descripción adicional.' }}</p>
    <div class="task-card__meta">
      <span class="date-label" :class="{ 'date-label--late': vencida }">
        <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18"/></svg>
        {{ fecha }} <strong v-if="vencida">· Vencida</strong>
      </span>
      <span class="status" :class="`status--${tarea.estado}`">{{ estado }}</span>
    </div>
    <div class="task-card__bottom">
      <button class="complete-btn" type="button" :disabled="ocupada" @click="emit('toggle', tarea)">
        <span class="complete-btn__check">{{ tarea.estado === 'completada' ? '✓' : '' }}</span>
        {{ tarea.estado === 'completada' ? 'Marcar pendiente' : 'Marcar completada' }}
      </button>
      <div class="task-card__actions">
        <button type="button" class="icon-button" aria-label="Editar tarea" title="Editar tarea" :disabled="ocupada" @click="emit('edit', tarea)">
          <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m16 5 3 3M4 20l4.7-1 11-11a2.1 2.1 0 0 0-3-3l-11 11L4 20Z"/></svg>
        </button>
        <button type="button" class="icon-button icon-button--danger" aria-label="Eliminar tarea" title="Eliminar tarea" :disabled="ocupada" @click="emit('delete', tarea)">
          <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 7h16M9 7V4h6v3m3 0-1 13H7L6 7m4 4v6m4-6v6"/></svg>
        </button>
      </div>
    </div>
  </article>
</template>
