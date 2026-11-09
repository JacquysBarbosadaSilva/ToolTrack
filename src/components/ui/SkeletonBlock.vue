<template>
  <div
    class="bg-[#222E3F]/80 animate-pulse"
    :class="[
      rounded || 'rounded-sm',
      width || 'w-full',
      height || 'h-4',
      blockClass || ''
    ]"
    aria-hidden="true"
  ></div>
</template>

<script setup lang="ts">
defineProps<{
  width?: string
  height?: string
  rounded?: string
  blockClass?: string
}>()
</script>
