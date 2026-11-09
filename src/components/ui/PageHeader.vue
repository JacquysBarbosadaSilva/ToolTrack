<template>
  <header class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
    <div>
      <h1 class="text-xl sm:text-2xl font-bold font-mono uppercase tracking-wider text-[#E6EBF2]">
        {{ title }}
      </h1>
      <p v-if="subtitle" class="text-xs text-slate-400 mt-0.5">
        {{ subtitle }}
      </p>
    </div>

    <div v-if="$slots.actions" class="flex items-center gap-2 flex-wrap">
      <slot name="actions" />
    </div>
  </header>
</template>

<script setup lang="ts">
defineProps<{
  title: string
  subtitle?: string
}>()
</script>
