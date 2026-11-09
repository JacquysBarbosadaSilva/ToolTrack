<template>
  <div
    class="bg-[#18212E] border border-[#2A3647] rounded-none transition-all text-[#E6EBF2]"
    :class="[
      cardClass
    ]"
  >

    <header
      v-if="$slots.header || title"
      class="px-3.5 sm:px-4 py-2.5 sm:py-3 border-b border-[#2A3647] bg-[#1C2636] rounded-none flex flex-col sm:flex-row sm:items-center justify-between gap-2"
    >
      <slot name="header">
        <div>
          <h2 class="text-sm font-mono font-bold uppercase tracking-wider text-[#E6EBF2] flex items-center gap-2">
            <slot name="icon" />
            <span>{{ title }}</span>
          </h2>
          <p v-if="subtitle" class="text-xs text-slate-400 mt-0.5 font-sans">
            {{ subtitle }}
          </p>
        </div>
        <div v-if="$slots.actions" class="flex items-center gap-2 shrink-0">
          <slot name="actions" />
        </div>
      </slot>
    </header>

    <div :class="noPadding ? '' : (paddingClass || 'p-3.5 sm:p-4')">
      <slot />
    </div>

    <footer
      v-if="$slots.footer"
      class="px-3.5 sm:px-4 py-2.5 border-t border-[#2A3647] bg-[#131B26] rounded-none"
    >
      <slot name="footer" />
    </footer>
  </div>
</template>

<script setup lang="ts">
withDefaults(
  defineProps<{
    title?: string
    subtitle?: string
    noPadding?: boolean
    paddingClass?: string
    cardClass?: string
  }>(),
  {
    title: '',
    subtitle: '',
    noPadding: false,
    paddingClass: 'p-3.5 sm:p-4',
    cardClass: ''
  }
)
</script>
