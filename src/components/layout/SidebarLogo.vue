<template>
  <div class="flex items-center gap-2.5 select-none transition-all duration-300" :class="{ 'justify-center': collapsed }">

    <div
      class="relative flex items-center justify-center shrink-0 transition-transform"
    >
      <img
        :src="logoImg"
        alt="ToolTrack Logo"
        class="w-10 h-10 object-contain select-none pointer-events-none"
      />
    </div>

    <div v-if="!collapsed" class="flex flex-col min-w-0 transition-opacity duration-200">
      <span class="font-mono font-bold text-base tracking-wider text-[#E6EBF2] uppercase leading-tight">
        ToolTrack
      </span>
    </div>
  </div>
</template>

<script setup lang="ts">
import logoImg from '@/assets/logo-borda-branca.png'

defineProps<{
  collapsed?: boolean
}>()
</script>
