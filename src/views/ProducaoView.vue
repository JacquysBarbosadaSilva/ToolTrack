<template>
  <div class="space-y-4 pb-10 anim-fade-up">

    <header class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#2A3647]">
      <div>
        <h1 class="text-xl sm:text-2xl font-bold font-mono uppercase tracking-wider text-[#E6EBF2]">
          Esteiras/Máquinas
        </h1>
        <p class="text-xs text-slate-400 mt-0.5 font-sans">
          Visão geral do inventário de produção e status operacional.
        </p>
      </div>

      <div ref="topAddBtnRef">
        <BaseButton
          id="btn-add-machine-top"
          variant="primary"
          size="sm"
          @click="isModalOpen = true"
        >
          + Adicionar Nova Esteira/Máquina
        </BaseButton>
      </div>
    </header>

    <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
      <div class="flex flex-wrap items-center gap-2">
        <!-- Seletor de Modo de Visualização: Tabela (padrão) e Cards -->
        <div class="flex items-center bg-[#131B26] p-0.5 rounded-sm border border-[#2A3647] shrink-0">
          <button
            type="button"
            @click="viewMode = 'table'"
            class="flex items-center gap-1.5 px-2.5 py-1 text-xs font-mono uppercase tracking-wider rounded-sm transition-colors cursor-pointer"
            :class="viewMode === 'table' ? 'bg-[#0B4FB3] text-white font-semibold' : 'text-slate-400 hover:text-white'"
            title="Visualização em Tabela"
          >
            <Table class="w-3.5 h-3.5" />
            <span class="hidden sm:inline">Tabela</span>
          </button>

          <button
            type="button"
            @click="viewMode = 'cards'"
            class="flex items-center gap-1.5 px-2.5 py-1 text-xs font-mono uppercase tracking-wider rounded-sm transition-colors cursor-pointer"
            :class="viewMode === 'cards' ? 'bg-[#0B4FB3] text-white font-semibold' : 'text-slate-400 hover:text-white'"
            title="Visualização em Cards"
          >
            <LayoutGrid class="w-3.5 h-3.5" />
            <span class="hidden sm:inline">Cards</span>
          </button>
        </div>

        <!-- Filtros de Ordenação em Modo Cards -->
        <div v-if="viewMode === 'cards'" class="flex items-center gap-1 bg-[#131B26] p-0.5 rounded-sm border border-[#2A3647] flex-wrap">
          <span class="text-[10px] font-mono text-slate-400 uppercase tracking-wider px-1.5 hidden md:inline">
            Ordenar:
          </span>

          <button
            v-for="opt in sortOptions"
            :key="opt.field"
            type="button"
            @click="toggleSort(opt.field)"
            class="flex items-center gap-1 px-2 py-1 text-xs font-mono uppercase tracking-wider rounded-sm transition-colors cursor-pointer"
            :class="sortField === opt.field ? 'bg-[#0B4FB3] text-white font-semibold' : 'text-slate-400 hover:text-white'"
            :title="`Ordenar por ${opt.label}`"
          >
            <span>{{ opt.label }}</span>
            <component
              v-if="sortField === opt.field"
              :is="sortDirection === 'asc' ? ChevronUp : ChevronDown"
              class="w-3 h-3 text-white"
            />
          </button>
        </div>
      </div>

      <div class="relative w-full sm:w-64">
        <Search class="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
        <input
          v-model="searchQuery"
          type="text"
          id="search-machine"
          placeholder="Buscar máquina..."
          class="w-full pl-10 pr-4 py-1.5 text-xs font-normal text-slate-200 bg-[#131B26] border border-[#2A3647] rounded-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-all placeholder:text-slate-500 font-sans"
        />
      </div>
    </div>

    <div v-if="error" class="py-3">
      <ErrorState :message="error" @retry="fetchMachines" />
    </div>

    <div v-else-if="isLoading" class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-3">
      <div
        v-for="n in 5"
        :key="`skeleton-machine-${n}`"
        class="bg-[#18212E] rounded-sm border border-[#2A3647] p-3.5 space-y-3"
      >
        <div class="flex justify-between items-center">
          <SkeletonBlock class="h-3 w-16 rounded-sm" />
          <SkeletonBlock class="h-4 w-14 rounded-sm" />
        </div>
        <SkeletonBlock class="h-5 w-28 rounded-sm" />
        <div class="grid grid-cols-2 gap-3 pt-1">
          <SkeletonBlock class="h-8 w-full rounded-sm" />
          <SkeletonBlock class="h-8 w-full rounded-sm" />
        </div>
        <div class="border-t border-[#2A3647] pt-2.5 flex justify-between">
          <SkeletonBlock class="h-3 w-24 rounded-sm" />
          <SkeletonBlock class="h-4 w-4 rounded-sm" />
        </div>
      </div>
    </div>

    <div v-else-if="filteredMachines.length === 0" class="py-4">
      <EmptyState title="Nenhuma máquina encontrada" />
    </div>

    <!-- MODO TABELA (Padrão) com Ordenação -->
    <div v-else-if="viewMode === 'table'" class="bg-[#18212E] border border-[#2A3647] rounded-none overflow-hidden overflow-x-auto">
      <table class="w-full table-auto border-collapse select-text">
        <thead class="sticky top-0 z-10 bg-[#1C2636] border-b border-[#2A3647]">
          <tr>
            <th
              scope="col"
              @click="toggleSort('id')"
              @keydown.enter.prevent="toggleSort('id')"
              @keydown.space.prevent="toggleSort('id')"
              tabindex="0"
              :aria-sort="getAriaSort('id')"
              class="py-2.5 px-3 sm:px-4 text-xs font-mono font-semibold text-slate-300 uppercase tracking-wider text-left border-r border-[#2A3647]/40 cursor-pointer select-none hover:bg-[#222E3F] focus-visible:outline-2 focus-visible:outline-[#0B4FB3]"
            >
              <div class="flex items-center gap-1.5">
                <span>ID</span>
                <component :is="getSortIcon('id')" class="w-3.5 h-3.5 text-slate-400" />
              </div>
            </th>

            <th
              scope="col"
              @click="toggleSort('name')"
              @keydown.enter.prevent="toggleSort('name')"
              @keydown.space.prevent="toggleSort('name')"
              tabindex="0"
              :aria-sort="getAriaSort('name')"
              class="py-2.5 px-3 sm:px-4 text-xs font-mono font-semibold text-slate-300 uppercase tracking-wider text-left border-r border-[#2A3647]/40 cursor-pointer select-none hover:bg-[#222E3F] focus-visible:outline-2 focus-visible:outline-[#0B4FB3]"
            >
              <div class="flex items-center gap-1.5">
                <span>Nome da Máquina</span>
                <component :is="getSortIcon('name')" class="w-3.5 h-3.5 text-slate-400" />
              </div>
            </th>

            <th scope="col" class="py-2.5 px-3 sm:px-4 text-xs font-mono font-semibold text-slate-300 uppercase tracking-wider text-left border-r border-[#2A3647]/40">
              Informações / Setor
            </th>

            <th
              scope="col"
              @click="toggleSort('status')"
              @keydown.enter.prevent="toggleSort('status')"
              @keydown.space.prevent="toggleSort('status')"
              tabindex="0"
              :aria-sort="getAriaSort('status')"
              class="py-2.5 px-3 sm:px-4 text-xs font-mono font-semibold text-slate-300 uppercase tracking-wider text-center border-r border-[#2A3647]/40 cursor-pointer select-none hover:bg-[#222E3F] focus-visible:outline-2 focus-visible:outline-[#0B4FB3]"
            >
              <div class="flex items-center justify-center gap-1.5">
                <span>Status</span>
                <component :is="getSortIcon('status')" class="w-3.5 h-3.5 text-slate-400" />
              </div>
            </th>

            <th
              scope="col"
              @click="toggleSort('producaoHora')"
              @keydown.enter.prevent="toggleSort('producaoHora')"
              @keydown.space.prevent="toggleSort('producaoHora')"
              tabindex="0"
              :aria-sort="getAriaSort('producaoHora')"
              class="py-2.5 px-3 sm:px-4 text-xs font-mono font-semibold text-slate-300 uppercase tracking-wider text-right border-r border-[#2A3647]/40 cursor-pointer select-none hover:bg-[#222E3F] focus-visible:outline-2 focus-visible:outline-[#0B4FB3]"
            >
              <div class="flex items-center justify-end gap-1.5">
                <span>Produção/h</span>
                <component :is="getSortIcon('producaoHora')" class="w-3.5 h-3.5 text-slate-400" />
              </div>
            </th>

            <th
              scope="col"
              @click="toggleSort('eficienciaOEE')"
              @keydown.enter.prevent="toggleSort('eficienciaOEE')"
              @keydown.space.prevent="toggleSort('eficienciaOEE')"
              tabindex="0"
              :aria-sort="getAriaSort('eficienciaOEE')"
              class="py-2.5 px-3 sm:px-4 text-xs font-mono font-semibold text-slate-300 uppercase tracking-wider text-right border-r border-[#2A3647]/40 cursor-pointer select-none hover:bg-[#222E3F] focus-visible:outline-2 focus-visible:outline-[#0B4FB3]"
            >
              <div class="flex items-center justify-end gap-1.5">
                <span>OEE</span>
                <component :is="getSortIcon('eficienciaOEE')" class="w-3.5 h-3.5 text-slate-400" />
              </div>
            </th>

            <th scope="col" class="py-2.5 px-3 sm:px-4 text-xs font-mono font-semibold text-slate-300 uppercase tracking-wider text-center">
              Ações
            </th>
          </tr>
        </thead>
        <tbody class="divide-y divide-[#2A3647]">
          <tr
            v-for="machine in sortedMachines"
            :key="machine.id"
            class="h-10 even:bg-[#151D28] odd:bg-[#18212E] hover:bg-[#1F2B3D] transition-colors"
          >
            <td class="px-3 sm:px-4 py-2 text-xs font-mono text-slate-400 border-r border-[#2A3647]/30">
              #{{ machine.id }}
            </td>
            <td class="px-3 sm:px-4 py-2 text-xs font-medium text-[#E6EBF2] font-sans border-r border-[#2A3647]/30">
              {{ machine.name }}
            </td>
            <td class="px-3 sm:px-4 py-2 text-xs text-slate-400 font-sans border-r border-[#2A3647]/30 truncate max-w-xs">
              {{ machine.extraInfo || '-' }}
            </td>
            <td class="px-3 sm:px-4 py-2 text-xs text-center border-r border-[#2A3647]/30">
              <div class="inline-flex items-center gap-1.5 font-mono uppercase text-xs" :class="getMachineStatusTextColor(machine.status)">
                <span class="w-2 h-2 rounded-none shrink-0" :class="getMachineStatusMarkerColor(machine.status)" />
                <span>{{ machine.status }}</span>
              </div>
            </td>
            <td class="px-3 sm:px-4 py-2 text-xs font-mono tabular-nums text-right text-[#E6EBF2] border-r border-[#2A3647]/30">
              {{ machine.producaoHora || '--' }}
            </td>
            <td class="px-3 sm:px-4 py-2 text-xs font-mono tabular-nums text-right text-[#E6EBF2] border-r border-[#2A3647]/30">
              {{ machine.eficienciaOEE || '--' }}
            </td>
            <td class="px-3 sm:px-4 py-2 text-xs text-center">
              <div class="flex items-center justify-center gap-1.5">
                <button
                  type="button"
                  @click="handleOpenEditModal(machine)"
                  class="w-7 h-7 rounded-sm border border-[#2A3647] bg-[#131B26] hover:bg-[#222E3F] text-slate-400 hover:text-slate-100 flex items-center justify-center transition-colors cursor-pointer"
                  title="Editar"
                  aria-label="Editar"
                >
                  <Pencil class="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  @click="handleConfirmDelete(machine)"
                  class="w-7 h-7 rounded-sm border border-[#2A3647] bg-[#131B26] hover:bg-red-950/40 hover:border-red-500/40 text-slate-400 hover:text-red-400 flex items-center justify-center transition-colors cursor-pointer"
                  title="Excluir"
                  aria-label="Excluir"
                >
                  <Trash2 class="w-3.5 h-3.5" />
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- MODO CARDS (padrão 3 colunas, responsivo para 2 e 1) -->
    <div v-else class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
      <MachineCard
        v-for="machine in sortedMachines"
        :key="machine.id"
        :machine="machine"
        @edit="handleOpenEditModal"
        @delete="handleConfirmDelete"
      />
    </div>

    <!-- Botão Flutuante de Adicionar Máquina -->
    <Transition
      enter-active-class="transition duration-150 ease-out"
      enter-from-class="opacity-0 translate-y-2 scale-95"
      enter-to-class="opacity-100 translate-y-0 scale-100"
      leave-active-class="transition duration-150 ease-in"
      leave-from-class="opacity-100 translate-y-0 scale-100"
      leave-to-class="opacity-0 translate-y-2 scale-95"
    >
      <button
        v-if="isFloatingBtnVisible"
        type="button"
        @click="isModalOpen = true"
        class="fixed bottom-4 right-4 z-40 flex items-center gap-2 px-3.5 py-2.5 bg-[#0B4FB3] hover:bg-[#093F8F] active:bg-[#073275] text-white font-mono uppercase tracking-wider font-semibold text-xs border border-blue-400/60 rounded-sm shadow-xl focus-visible:outline-2 focus-visible:outline-white cursor-pointer"
        title="Adicionar Nova Esteira/Máquina"
        aria-label="Adicionar Nova Esteira/Máquina"
      >
        <Plus class="w-4 h-4 shrink-0 stroke-[2.5]" />
        <span class="hidden sm:inline">Nova Máquina</span>
      </button>
    </Transition>

    <Teleport to="body">
      <Transition name="modal">
      <div
        v-if="isModalOpen"
        class="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4"
        @click.self="isModalOpen = false"
      >
        <div class="bg-[#18212E] rounded-sm border border-[#2A3647] max-w-md w-full p-5 space-y-3.5 anim-scale-in text-[#E6EBF2]">
          <div class="flex items-center justify-between pb-2.5 border-b border-[#2A3647]">
            <h3 class="text-sm font-mono font-bold uppercase tracking-wider text-[#E6EBF2]">
              Adicionar Nova Esteira/Máquina
            </h3>
            <button
              type="button"
              @click="isModalOpen = false"
              class="w-7 h-7 rounded-sm flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/5 transition-colors cursor-pointer"
            >
              <X class="w-4 h-4" />
            </button>
          </div>

          <form @submit.prevent="handleSaveMachine" class="space-y-3.5">
            <div>
              <label class="block text-[11px] font-mono uppercase tracking-wider font-semibold text-slate-400 mb-1">
                Nome da Máquina *
              </label>
              <input
                v-model="newMachineForm.name"
                type="text"
                required
                placeholder="Ex: Esteira B-1"
                class="w-full px-3 py-2 text-xs font-normal text-slate-200 bg-[#131B26] border border-[#2A3647] rounded-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-all placeholder:text-slate-500 font-sans"
              />
            </div>

            <div>
              <label class="block text-[11px] font-mono uppercase tracking-wider font-semibold text-slate-400 mb-1">
                Status Inicial *
              </label>
              <select
                v-model="newMachineForm.status"
                class="w-full px-3 py-2 text-xs font-normal text-slate-200 bg-[#131B26] border border-[#2A3647] rounded-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-all cursor-pointer font-sans"
              >
                <option value="Operacional" class="bg-[#18212E] text-slate-200">Operacional</option>
                <option value="Parada" class="bg-[#18212E] text-slate-200">Parada</option>
                <option value="Manutenção" class="bg-[#18212E] text-slate-200">Manutenção</option>
                <option value="Setup" class="bg-[#18212E] text-slate-200">Setup</option>
              </select>
            </div>

            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="block text-[11px] font-mono uppercase tracking-wider font-semibold text-slate-400 mb-1">
                  Produção (Hora)
                </label>
                <input
                  v-model="newMachineForm.producaoHora"
                  type="text"
                  placeholder="Ex: 850 unid."
                  class="w-full px-3 py-2 text-xs font-mono tabular-nums text-slate-200 bg-[#131B26] border border-[#2A3647] rounded-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-all placeholder:text-slate-500"
                />
              </div>
              <div>
                <label class="block text-[11px] font-mono uppercase tracking-wider font-semibold text-slate-400 mb-1">
                  Eficiência (OEE)
                </label>
                <input
                  v-model="newMachineForm.eficienciaOEE"
                  type="text"
                  placeholder="Ex: 92%"
                  class="w-full px-3 py-2 text-xs font-mono tabular-nums text-slate-200 bg-[#131B26] border border-[#2A3647] rounded-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-all placeholder:text-slate-500"
                />
              </div>
            </div>

            <div>
              <label class="block text-[11px] font-mono uppercase tracking-wider font-semibold text-slate-400 mb-1">
                Informação de Manutenção / Status
              </label>
              <input
                v-model="newMachineForm.extraInfo"
                type="text"
                placeholder="Ex: Última manutenção: 10/10/2026"
                class="w-full px-3 py-2 text-xs font-normal text-slate-200 bg-[#131B26] border border-[#2A3647] rounded-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-all placeholder:text-slate-500 font-sans"
              />
            </div>

            <div class="flex items-center justify-end gap-2 pt-3 border-t border-[#2A3647]">
              <button
                type="button"
                @click="isModalOpen = false"
                class="px-3.5 py-1.5 text-xs font-mono uppercase tracking-wider font-semibold text-slate-300 hover:text-white bg-[#131B26] border border-[#2A3647] hover:bg-[#1E293B] rounded-sm transition-colors cursor-pointer"
              >
                Cancelar
              </button>
              <BaseButton
                type="submit"
                variant="primary"
                :loading="isSaving"
                :disabled="isSaving"
              >
                Salvar Máquina
              </BaseButton>
            </div>
          </form>
        </div>
      </div>
    </Transition>
    </Teleport>

    <Teleport to="body">
      <Transition name="modal">
      <div
        v-if="isEditModalOpen"
        class="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/80 p-4"
        @click.self="isEditModalOpen = false"
      >
        <div class="bg-[#18212E] rounded-sm border border-[#2A3647] max-w-md w-full p-5 space-y-3.5 anim-scale-in text-[#E6EBF2]">
          <div class="flex items-center justify-between pb-2.5 border-b border-[#2A3647]">
            <h3 class="text-sm font-mono font-bold uppercase tracking-wider text-[#E6EBF2]">
              Editar Esteira/Máquina
            </h3>
            <button
              type="button"
              @click="isEditModalOpen = false"
              class="w-7 h-7 rounded-sm flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/5 transition-colors cursor-pointer"
            >
              <X class="w-4 h-4" />
            </button>
          </div>

          <form @submit.prevent="handleSaveEditMachine" class="space-y-3.5">
            <div>
              <label class="block text-[11px] font-mono uppercase tracking-wider font-semibold text-slate-400 mb-1">
                Nome da Máquina *
              </label>
              <input
                v-model="editMachineForm.name"
                type="text"
                required
                placeholder="Ex: Esteira B-1"
                class="w-full px-3 py-2 text-xs font-normal text-slate-200 bg-[#131B26] border border-[#2A3647] rounded-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-all font-sans"
              />
            </div>

            <div>
              <label class="block text-[11px] font-mono uppercase tracking-wider font-semibold text-slate-400 mb-1">
                Status *
              </label>
              <select
                v-model="editMachineForm.status"
                class="w-full px-3 py-2 text-xs font-normal text-slate-200 bg-[#131B26] border border-[#2A3647] rounded-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-all cursor-pointer font-sans"
              >
                <option value="Operacional" class="bg-[#18212E] text-slate-200">Operacional</option>
                <option value="Parada" class="bg-[#18212E] text-slate-200">Parada</option>
                <option value="Manutenção" class="bg-[#18212E] text-slate-200">Manutenção</option>
                <option value="Setup" class="bg-[#18212E] text-slate-200">Setup</option>
              </select>
            </div>

            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="block text-[11px] font-mono uppercase tracking-wider font-semibold text-slate-400 mb-1">
                  Produção (Hora)
                </label>
                <input
                  v-model="editMachineForm.producaoHora"
                  type="text"
                  placeholder="Ex: 850 unid."
                  class="w-full px-3 py-2 text-xs font-mono tabular-nums text-slate-200 bg-[#131B26] border border-[#2A3647] rounded-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-all"
                />
              </div>
              <div>
                <label class="block text-[11px] font-mono uppercase tracking-wider font-semibold text-slate-400 mb-1">
                  Eficiência (OEE)
                </label>
                <input
                  v-model="editMachineForm.eficienciaOEE"
                  type="text"
                  placeholder="Ex: 92%"
                  class="w-full px-3 py-2 text-xs font-mono tabular-nums text-slate-200 bg-[#131B26] border border-[#2A3647] rounded-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-all"
                />
              </div>
            </div>

            <div>
              <label class="block text-[11px] font-mono uppercase tracking-wider font-semibold text-slate-400 mb-1">
                Informação de Manutenção / Status
              </label>
              <input
                v-model="editMachineForm.extraInfo"
                type="text"
                placeholder="Ex: Última manutenção: 10/10/2026"
                class="w-full px-3 py-2 text-xs font-normal text-slate-200 bg-[#131B26] border border-[#2A3647] rounded-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-all"
              />
            </div>

            <div class="flex items-center justify-end gap-2 pt-3 border-t border-[#2A3647]">
              <button
                type="button"
                @click="isEditModalOpen = false"
                class="px-3.5 py-1.5 text-xs font-mono uppercase tracking-wider font-semibold text-slate-300 hover:text-white bg-[#131B26] border border-[#2A3647] hover:bg-[#1E293B] rounded-sm transition-colors cursor-pointer"
              >
                Cancelar
              </button>
              <BaseButton
                type="submit"
                variant="primary"
                :loading="isSaving"
                :disabled="isSaving"
              >
                Salvar Alterações
              </BaseButton>
            </div>
          </form>
        </div>
      </div>
    </Transition>
    </Teleport>

    <Teleport to="body">
      <Transition name="modal">
      <div
        v-if="isDeleteModalOpen"
        class="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4"
        @click.self="isDeleteModalOpen = false"
      >
        <div class="bg-[#18212E] rounded-sm max-w-md w-full border border-[#2A3647] p-5 text-left anim-scale-in text-[#E6EBF2]">
          <div class="flex items-center gap-2 pb-2.5 border-b border-[#2A3647]">
            <AlertTriangle class="w-4 h-4 text-slate-300 shrink-0" />
            <h3 class="text-sm font-mono font-bold uppercase tracking-wider text-[#E6EBF2]">
              Excluir Esteira/Máquina
            </h3>
          </div>

          <div class="py-4 space-y-2">
            <p class="text-xs text-slate-300 font-sans leading-relaxed">
              A máquina <strong class="text-[#E6EBF2] font-mono">{{ machineToDelete?.name }}</strong> (#{{ machineToDelete?.id }}) e seus registros de produção serão removidos permanentemente.
            </p>
            <p class="text-[11px] text-slate-400 font-mono">
              Esta ação não pode ser desfeita.
            </p>
          </div>

          <div class="grid grid-cols-2 gap-2 pt-2 border-t border-[#2A3647]">
            <button
              type="button"
              @click="isDeleteModalOpen = false"
              class="h-11 px-4 text-xs font-mono uppercase tracking-wider font-semibold text-slate-300 hover:text-white bg-[#131B26] hover:bg-[#1E293B] border border-[#2A3647] rounded-sm transition-colors cursor-pointer flex items-center justify-center"
            >
              Cancelar
            </button>

            <button
              type="button"
              :disabled="isDeleting"
              @click="handleExecuteDeleteMachine"
              class="h-11 px-4 text-xs font-mono uppercase tracking-wider font-semibold text-white bg-red-600 hover:bg-red-700 active:bg-red-800 rounded-sm transition-colors cursor-pointer flex items-center justify-center disabled:opacity-50"
            >
              <span v-if="isDeleting" class="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
              <span v-else>Excluir</span>
            </button>
          </div>
        </div>
      </div>
    </Transition>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { onBeforeRouteLeave } from 'vue-router'
import { storeToRefs } from 'pinia'
import {
  Search,
  AlertTriangle,
  X,
  Table,
  LayoutGrid,
  Pencil,
  Trash2,
  Plus,
  ChevronUp,
  ChevronDown,
  ArrowUpDown
} from 'lucide-vue-next'
import { useProducaoStore } from '@/stores/producaoStore'
import { MachineCard, BaseButton, SkeletonBlock, ErrorState, EmptyState } from '@/components/ui'
import { showToast } from '@/services/toast'
import type { Machine, MachineStatus } from '@/types/producao'

const producaoStore = useProducaoStore()
const {
  isLoading,
  isSaving,
  isDeleting,
  error,
  searchQuery,
  filteredMachines
} = storeToRefs(producaoStore)

const { fetchMachines, addMachine, updateMachine, deleteMachine } = producaoStore

const viewMode = ref<'table' | 'cards'>('table')

type SortField = 'id' | 'name' | 'status' | 'producaoHora' | 'eficienciaOEE'
type SortDirection = 'asc' | 'desc'

const sortOptions: { field: SortField; label: string }[] = [
  { field: 'status', label: 'Status' },
  { field: 'id', label: 'ID' },
  { field: 'name', label: 'Nome' },
  { field: 'producaoHora', label: 'Prod/h' },
  { field: 'eficienciaOEE', label: 'OEE' }
]

const sortField = ref<SortField>('status')
const sortDirection = ref<SortDirection>('asc')

const statusGravity: Record<string, number> = {
  'Parada': 1,
  'Manutenção': 2,
  'Setup': 3,
  'Operacional': 4
}

function parseNumber(val: string | undefined | null): number {
  if (!val) return 0
  const match = String(val).match(/[-+]?\d*\.?\d+/)
  return match ? parseFloat(match[0]) : 0
}

const sortedMachines = computed(() => {
  const list = [...filteredMachines.value]
  return list.sort((a, b) => {
    let result = 0
    if (sortField.value === 'status') {
      const gA = statusGravity[a.status] ?? 99
      const gB = statusGravity[b.status] ?? 99
      result = gA - gB
    } else if (sortField.value === 'producaoHora') {
      result = parseNumber(a.producaoHora) - parseNumber(b.producaoHora)
    } else if (sortField.value === 'eficienciaOEE') {
      result = parseNumber(a.eficienciaOEE) - parseNumber(b.eficienciaOEE)
    } else if (sortField.value === 'id') {
      result = a.id.localeCompare(b.id, 'pt-BR', { numeric: true })
    } else if (sortField.value === 'name') {
      result = a.name.localeCompare(b.name, 'pt-BR')
    }
    return sortDirection.value === 'asc' ? result : -result
  })
})

function toggleSort(field: SortField) {
  if (sortField.value === field) {
    sortDirection.value = sortDirection.value === 'asc' ? 'desc' : 'asc'
  } else {
    sortField.value = field
    sortDirection.value = 'asc'
  }
}

function getSortIcon(field: SortField) {
  if (sortField.value !== field) return ArrowUpDown
  return sortDirection.value === 'asc' ? ChevronUp : ChevronDown
}

function getAriaSort(field: SortField) {
  if (sortField.value !== field) return 'none'
  return sortDirection.value === 'asc' ? 'ascending' : 'descending'
}

const topAddBtnRef = ref<HTMLElement | null>(null)
const isFloatingBtnVisible = ref(false)
let observer: IntersectionObserver | null = null

function getMachineStatusTextColor(status: string) {
  switch (status) {
    case 'Operacional':
      return 'text-emerald-400'
    case 'Parada':
      return 'text-red-400'
    case 'Manutenção':
    case 'Setup':
      return 'text-amber-400'
    default:
      return 'text-slate-400'
  }
}

function getMachineStatusMarkerColor(status: string) {
  switch (status) {
    case 'Operacional':
      return 'bg-emerald-400'
    case 'Parada':
      return 'bg-red-400'
    case 'Manutenção':
    case 'Setup':
      return 'bg-amber-400'
    default:
      return 'bg-slate-400'
  }
}

const isModalOpen = ref(false)
const newMachineForm = ref<{
  name: string
  status: MachineStatus
  producaoHora: string
  eficienciaOEE: string
  extraInfo: string
}>({
  name: '',
  status: 'Operacional',
  producaoHora: '',
  eficienciaOEE: '',
  extraInfo: ''
})

async function handleSaveMachine() {
  if (!newMachineForm.value.name.trim()) {
    showToast('Informe o nome da máquina.', 'warning')
    return
  }
  try {
    await addMachine({
      id: `MCH-${Math.floor(1000 + Math.random() * 9000)}`,
      name: newMachineForm.value.name.trim(),
      status: newMachineForm.value.status,
      producaoHora: newMachineForm.value.producaoHora.trim(),
      eficienciaOEE: newMachineForm.value.eficienciaOEE.trim(),
      extraInfo: newMachineForm.value.extraInfo.trim()
    })
    isModalOpen.value = false
    newMachineForm.value = {
      name: '',
      status: 'Operacional',
      producaoHora: '',
      eficienciaOEE: '',
      extraInfo: ''
    }
    showToast('Máquina adicionada com sucesso!', 'success')
  } catch (err: any) {
    showToast(err?.message || 'Erro ao adicionar máquina.', 'error')
  }
}

const isEditModalOpen = ref(false)
const editingMachineId = ref<string | null>(null)
const editMachineForm = ref<{
  name: string
  status: MachineStatus
  producaoHora: string
  eficienciaOEE: string
  extraInfo: string
}>({
  name: '',
  status: 'Operacional',
  producaoHora: '',
  eficienciaOEE: '',
  extraInfo: ''
})

function handleOpenEditModal(machine: Machine) {
  editingMachineId.value = machine.id
  editMachineForm.value = {
    name: machine.name,
    status: machine.status,
    producaoHora: machine.producaoHora || '',
    eficienciaOEE: machine.eficienciaOEE || '',
    extraInfo: machine.extraInfo || ''
  }
  isEditModalOpen.value = true
}

async function handleSaveEditMachine() {
  if (!editMachineForm.value.name.trim()) {
    showToast('Informe o nome da máquina.', 'warning')
    return
  }
  if (!editingMachineId.value) return

  try {
    await updateMachine(editingMachineId.value, {
      name: editMachineForm.value.name.trim(),
      status: editMachineForm.value.status,
      producaoHora: editMachineForm.value.producaoHora.trim(),
      eficienciaOEE: editMachineForm.value.eficienciaOEE.trim(),
      extraInfo: editMachineForm.value.extraInfo.trim()
    })
    isEditModalOpen.value = false
    editingMachineId.value = null
    showToast('Máquina atualizada com sucesso!', 'success')
  } catch (err: any) {
    showToast(err?.message || 'Erro ao atualizar máquina.', 'error')
  }
}

const isDeleteModalOpen = ref(false)
const machineToDelete = ref<Machine | null>(null)

function handleConfirmDelete(machine: Machine) {
  machineToDelete.value = machine
  isDeleteModalOpen.value = true
}

async function handleExecuteDeleteMachine() {
  if (!machineToDelete.value) return
  const id = machineToDelete.value.id
  try {
    await deleteMachine(id)
    isDeleteModalOpen.value = false
    machineToDelete.value = null
    showToast('Máquina removida com sucesso!', 'success')
  } catch (err: any) {
    showToast(err?.message || 'Erro ao excluir máquina.', 'error')
  }
}

let pollInterval: ReturnType<typeof setInterval> | null = null

onMounted(() => {
  fetchMachines()
  if (typeof IntersectionObserver !== 'undefined' && topAddBtnRef.value) {
    observer = new IntersectionObserver(
      ([entry]) => {
        isFloatingBtnVisible.value = !entry.isIntersecting
      },
      { threshold: 0 }
    )
    observer.observe(topAddBtnRef.value)
  }
  pollInterval = setInterval(() => {
    if (
      document.visibilityState === 'visible' &&
      !isSaving.value &&
      !isDeleting.value &&
      !isModalOpen.value &&
      !isEditModalOpen.value &&
      !isDeleteModalOpen.value
    ) {
      producaoStore.fetchMachines(true)
    }
  }, 3500)
})

onUnmounted(() => {
  if (observer) {
    observer.disconnect()
    observer = null
  }
  if (pollInterval) {
    clearInterval(pollInterval)
    pollInterval = null
  }
})

onBeforeRouteLeave(() => {
  if (pollInterval) {
    clearInterval(pollInterval)
    pollInterval = null
  }
  isModalOpen.value = false
  isEditModalOpen.value = false
  isDeleteModalOpen.value = false
  machineToDelete.value = null
})
</script>

<style scoped>
.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.2s ease;
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}
</style>
