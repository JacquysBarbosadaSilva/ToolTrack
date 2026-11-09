<template>
  <div class="input-pill-wrapper" :class="{ 'is-focused': isFocused, 'has-error': hasError }">

    <div class="icon-slot">

      <svg
        v-if="icon === 'user'"
        class="input-icon"
        viewBox="0 0 24 24"
        fill="currentColor"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path d="M12 12c2.7 0 4.8-2.1 4.8-4.8S14.7 2.4 12 2.4 7.2 4.5 7.2 7.2 9.3 12 12 12zm0 2.4c-3.2 0-9.6 1.6-9.6 4.8V21.6h19.2v-2.4c0-3.2-6.4-4.8-9.6-4.8z" />
      </svg>

      <svg
        v-else-if="icon === 'email'"
        class="input-icon"
        viewBox="0 0 24 24"
        fill="currentColor"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z" />
      </svg>

      <svg
        v-else-if="icon === 'lock'"
        class="input-icon"
        viewBox="0 0 24 24"
        fill="currentColor"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path d="M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zm-6 9c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm3.1-9H8.9V6c0-1.71 1.39-3.1 3.1-3.1 1.71 0 3.1 1.39 3.1 3.1v2z" />
      </svg>
    </div>

    <input
      :id="id"
      :type="type"
      :value="modelValue"
      :placeholder="placeholder"
      :required="required"
      :disabled="disabled"
      autocomplete="off"
      class="pill-input"
      @input="$emit('update:modelValue', $event.target.value)"
      @focus="isFocused = true"
      @blur="isFocused = false"
    />
  </div>
</template>

<script setup>
import { ref } from 'vue'

defineProps({
  id: {
    type: String,
    default: ''
  },
  modelValue: {
    type: String,
    default: ''
  },
  placeholder: {
    type: String,
    default: ''
  },
  type: {
    type: String,
    default: 'text'
  },
  icon: {
    type: String,
    default: 'user'
  },
  required: {
    type: Boolean,
    default: false
  },
  disabled: {
    type: Boolean,
    default: false
  },
  hasError: {
    type: Boolean,
    default: false
  }
})

defineEmits(['update:modelValue'])

const isFocused = ref(false)
</script>

<style scoped>
.input-pill-wrapper {
  display: flex;
  align-items: center;
  width: 100%;
  height: 42px;
  background-color: #131B26;
  border-radius: 2px;
  padding: 0 14px;
  box-sizing: border-box;
  transition: all 0.15s ease;
  border: 1px solid #2A3647;
}

.input-pill-wrapper:hover {
  background-color: #18212E;
  border-color: #3B4B61;
}

.input-pill-wrapper.is-focused {
  background-color: #18212E;
  border-color: #0B4FB3;
  box-shadow: 0 0 0 1px #0B4FB3;
}

.input-pill-wrapper.has-error {
  border-color: #DC2626;
  background-color: rgba(220, 38, 38, 0.1);
}

.icon-slot {
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 10px;
  color: #64748B;
  flex-shrink: 0;
}

.input-icon {
  width: 18px;
  height: 18px;
  transition: color 0.15s ease;
}

.input-pill-wrapper.is-focused .icon-slot {
  color: #60A5FA;
}

.pill-input {
  flex: 1;
  border: none;
  outline: none;
  background: transparent;
  font-family: 'Inter', system-ui, -apple-system, sans-serif;
  font-size: 13px;
  font-weight: 500;
  color: #E6EBF2;
  width: 100%;
}

.pill-input::placeholder {
  color: #64748B;
  font-weight: 400;
  opacity: 1;
}

.pill-input:disabled {
  cursor: not-allowed;
  opacity: 0.5;
}
</style>
