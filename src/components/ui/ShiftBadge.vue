<template>
  <span class="text-xs font-mono text-slate-300 select-text">
    {{ shift }}
  </span>
</template>

<script setup lang="ts">
defineProps<{
  shift: string
}>()
</script>
