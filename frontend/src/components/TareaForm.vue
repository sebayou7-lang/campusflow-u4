<script setup>
import { reactive, watch } from 'vue';

const props = defineProps({ initial: { type: Object, default: null }, saving: Boolean, error: { type: String, default: '' } });
const emit = defineEmits(['save', 'cancel']);
const form = reactive({ titulo: '', descripcion: '', materia: '', prioridad: 'media', estado: 'pendiente', fecha_limite: '' });

watch(() => props.initial, (initial) => {
  form.titulo = initial?.titulo ?? '';
  form.descripcion = initial?.descripcion ?? '';
  form.materia = initial?.materia ?? '';
  form.prioridad = initial?.prioridad ?? 'media';
  form.estado = initial?.estado ?? 'pendiente';
  form.fecha_limite = initial?.fecha_limite ?? '';
}, { immediate: true });

function submit() {
  emit('save', { ...form, materia: form.materia.trim() || 'General', fecha_limite: form.fecha_limite || null });
}
</script>

<template>
  <div class="modal-backdrop" @click.self="emit('cancel')">
    <section class="modal-dialog" role="dialog" aria-modal="true" aria-labelledby="modal-title">
      <div class="modal-header">
        <div>
          <span class="eyebrow">GESTIÓN ACADÉMICA</span>
          <h2 id="modal-title">{{ initial ? 'Editar tarea' : 'Nueva tarea' }}</h2>
          <p>Organiza tu actividad con la información necesaria.</p>
        </div>
        <button class="modal-close" type="button" aria-label="Cerrar" :disabled="saving" @click="emit('cancel')">×</button>
      </div>
      <form class="task-form" @submit.prevent="submit">
        <label for="task-title">Título de la tarea <span>*</span></label>
        <input id="task-title" v-model="form.titulo" type="text" minlength="3" maxlength="120" required placeholder="Ej. Entregar práctica de programación" autofocus />

        <label for="task-subject">Materia o categoría</label>
        <input id="task-subject" v-model="form.materia" type="text" maxlength="55" placeholder="Ej. Aplicaciones Web" />

        <label for="task-description">Descripción</label>
        <textarea id="task-description" v-model="form.descripcion" maxlength="500" rows="3" placeholder="Escribe los detalles de la actividad..."></textarea>

        <div class="form-grid">
          <div>
            <label for="task-priority">Prioridad</label>
            <select id="task-priority" v-model="form.prioridad">
              <option value="baja">Baja</option>
              <option value="media">Media</option>
              <option value="alta">Alta</option>
            </select>
          </div>
          <div>
            <label for="task-status">Estado</label>
            <select id="task-status" v-model="form.estado">
              <option value="pendiente">Pendiente</option>
              <option value="en_proceso">En progreso</option>
              <option value="completada">Completada</option>
            </select>
          </div>
        </div>

        <label for="task-date">Fecha límite</label>
        <input id="task-date" v-model="form.fecha_limite" type="date" />
        <p v-if="error" class="message message--error" role="alert">{{ error }}</p>
        <div class="modal-footer">
          <button class="btn btn--outline" type="button" :disabled="saving" @click="emit('cancel')">Cancelar</button>
          <button class="btn btn--primary" type="submit" :disabled="saving">{{ saving ? 'Guardando...' : (initial ? 'Guardar cambios' : 'Crear tarea') }}</button>
        </div>
      </form>
    </section>
  </div>
</template>
