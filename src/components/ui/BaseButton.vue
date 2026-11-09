<template>
  <button
    :type="type"
    :disabled="disabled || loading"
    class="inline-flex items-center justify-center gap-1.5 font-mono uppercase tracking-wider font-semibold rounded-sm transition-all focus-visible:ring-2 focus-visible:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed select-none cursor-pointer"
    :class="[
      variantClasses,
      sizeClasses,
      buttonClass
    ]"
    @click="$emit('click', $event)"
  >

    <Loader2
      v-if="loading"
      class="w-4 h-4 animate-spin shrink-0"
    />

    <component
      :is="icon"
      v-else-if="icon"
      class="w-4 h-4 shrink-0"
    />

    <slot />
  </button>
</template>

<script setup lang="ts">
import { computed, type Component } from 'vue'
import { Loader2 } from 'lucide-vue-next'

export type ButtonVariant = 'primary' | 'outline-blue' | 'outline-green' | 'outline-gray'

const props = withDefaults(
  defineProps<{
    variant?: ButtonVariant
    loading?: boolean
    disabled?: boolean
    type?: 'button' | 'submit' | 'reset'
    icon?: Component
    size?: 'sm' | 'md' | 'lg'
    buttonClass?: string
  }>(),
  {
    variant: 'primary',
    loading: false,
    disabled: false,
    type: 'button',
    size: 'md',
    buttonClass: ''
  }
)

defineEmits<{
  (e: 'click', event: MouseEvent): void
}>()

const sizeClasses = computed(() => {
  switch (props.size) {
    case 'sm':
      return 'px-2.5 py-1 text-xs'
    case 'lg':
      return 'px-5 py-2.5 text-sm'
    case 'md':
    default:
      return 'px-4 py-1.5 text-xs'
  }
})

const variantClasses = computed(() => {
  switch (props.variant) {
    case 'outline-blue':
      return 'bg-[#131B26] border border-blue-500/50 text-blue-400 hover:bg-blue-950/40 hover:border-blue-400'
    case 'outline-green':
      return 'bg-[#131B26] border border-emerald-500/50 text-emerald-400 hover:bg-emerald-950/40 hover:border-emerald-400'
    case 'outline-gray':
      return 'bg-[#131B26] border border-[#2A3647] text-slate-300 hover:bg-[#1E293B] hover:text-white hover:border-slate-500'
    case 'primary':
    default:
      return 'bg-[#0B4FB3] hover:bg-[#093F8F] active:bg-[#073275] border border-blue-500/60 text-white'
  }
})
</script>
