<template>
  <div class="min-h-screen w-full font-sans antialiased bg-[#0F1620] text-[#E6EBF2]">
    <RouterView />

    <div
      v-if="activeToasts.length"
      class="fixed top-5 right-5 z-50 flex flex-col gap-2 max-w-sm pointer-events-none"
    >
      <TransitionGroup name="toast">
        <div
          v-for="toast in activeToasts"
          :key="toast.id"
          class="pointer-events-auto flex items-start gap-3 p-3 rounded-sm border text-xs leading-relaxed transition-all"
          :class="getToastClasses(toast.type)"
        >
          <span class="flex-1 font-medium">{{ toast.message }}</span>
          <button
            type="button"
            class="text-current opacity-70 hover:opacity-100 font-bold ml-1 cursor-pointer"
            @click="removeToast(toast.id)"
          >
            ✕
          </button>
        </div>
      </TransitionGroup>
    </div>
  </div>
</template>

<script setup lang="ts">
import { RouterView } from 'vue-router'
import { activeToasts, removeToast, type ToastItem } from '@/services/toast'

function getToastClasses(type: ToastItem['type']) {
  switch (type) {
    case 'error':
      return 'bg-[#18212E] border-red-500/50 text-red-300'
    case 'success':
      return 'bg-[#18212E] border-emerald-500/50 text-emerald-300'
    case 'warning':
      return 'bg-[#18212E] border-amber-500/50 text-amber-300'
    default:
      return 'bg-[#18212E] border-[#2A3647] text-[#E6EBF2]'
  }
}
</script>
