<template>
  <div class="min-h-screen bg-gray-950 text-gray-100 px-4 py-8 max-w-6xl mx-auto">
    <!-- Loading -->
    <div v-if="store.loading" class="flex flex-col items-center justify-center h-64 gap-4">
      <div class="w-10 h-10 border-4 border-gray-700 border-t-blue-500 rounded-full animate-spin"></div>
      <p class="text-gray-400 text-sm">Loading report…</p>
    </div>

    <!-- Error -->
    <div v-else-if="store.error" class="flex flex-col items-center justify-center h-64 gap-3 text-center">
      <p class="text-4xl">⚠️</p>
      <p class="text-red-400 font-semibold">{{ store.error }}</p>
      <p class="text-gray-500 text-sm">Reports expire after 24 hours.</p>
    </div>

    <!-- Report -->
    <template v-else-if="store.report">
      <!-- Header -->
      <div class="mb-6">
        <h1 class="text-2xl font-bold tracking-tight flex items-center gap-2">
          ⚔️ Albion Loot Reconciliation
        </h1>
        <p class="text-gray-400 text-sm mt-1">
          {{ new Date(store.report.createdAt).toLocaleString() }}
          <span v-if="store.report.memberFiltered" class="ml-2 text-xs bg-gray-800 px-2 py-0.5 rounded-full">Member filter active</span>
        </p>
      </div>

      <!-- KPI row -->
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        <div class="bg-gray-900 border border-gray-800 rounded-xl p-4 text-center">
          <div class="text-2xl font-bold text-gray-100">{{ store.report.allPlayers.length }}</div>
          <div class="text-xs text-gray-400 mt-1">Total Players</div>
        </div>
        <div class="bg-red-950/30 border border-red-900/50 rounded-xl p-4 text-center">
          <div class="text-2xl font-bold text-red-400">{{ store.unresolvedCount }}</div>
          <div class="text-xs text-gray-400 mt-1">Unresolved</div>
        </div>
        <div class="bg-blue-950/30 border border-blue-900/50 rounded-xl p-4 text-center">
          <div class="text-2xl font-bold text-blue-400">{{ store.tradeCount }}</div>
          <div class="text-xs text-gray-400 mt-1">Returned via Trade</div>
        </div>
        <div class="bg-green-950/30 border border-green-900/50 rounded-xl p-4 text-center">
          <div class="text-2xl font-bold text-green-400">{{ store.report.allPlayers.length - store.unresolvedCount - store.tradeCount }}</div>
          <div class="text-xs text-gray-400 mt-1">Resolved (Self)</div>
        </div>
      </div>

      <!-- Filter bar -->
      <div class="flex flex-wrap gap-3 mb-6">
        <input
          v-model="store.search"
          type="text"
          placeholder="Search player…"
          class="bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-sm text-gray-100 outline-none focus:border-blue-500 w-52"
        />
        <div class="flex rounded-lg overflow-hidden border border-gray-700 text-sm">
          <button
            v-for="opt in filterOpts"
            :key="opt.value"
            class="px-3 py-2 transition-colors"
            :class="store.showOnly === opt.value ? 'bg-blue-600 text-white' : 'bg-gray-900 text-gray-400 hover:bg-gray-800'"
            @click="store.showOnly = opt.value"
          >{{ opt.label }}</button>
        </div>
      </div>

      <!-- Player cards -->
      <section class="mb-10">
        <PlayerCard v-for="player in store.filteredPlayers" :key="player.playerName" :player="player" />
        <p v-if="store.filteredPlayers.length === 0" class="text-center text-gray-500 py-12">No players match the current filter.</p>
      </section>

      <!-- Guild Item Summary -->
      <section v-if="store.report.guildItemSummary.length > 0">
        <h2 class="text-sm font-bold uppercase tracking-wider text-gray-400 mb-3">Guild Item Summary</h2>
        <div class="bg-gray-900 border border-gray-800 rounded-xl overflow-x-auto">
          <table class="w-full text-sm">
            <thead>
              <tr class="border-b border-gray-800 text-xs text-gray-500 uppercase">
                <th class="px-4 py-3 text-left">Item</th>
                <th class="px-4 py-3 text-right">Looted</th>
                <th class="px-4 py-3 text-right">Lost</th>
                <th class="px-4 py-3 text-right">Deposited</th>
                <th class="px-4 py-3 text-right">Balance</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="g in store.report.guildItemSummary"
                :key="g.baseItemId"
                class="border-b border-gray-800/50 last:border-0 hover:bg-gray-800/40 transition-colors"
              >
                <td class="px-4 py-3 flex items-center gap-3">
                  <img
                    v-if="getRenderUrl(g.richItemId ?? g.baseItemId)"
                    :src="getRenderUrl(g.richItemId ?? g.baseItemId)!"
                    :alt="g.displayName"
                    class="w-8 h-8 rounded bg-gray-800 object-cover"
                    loading="lazy"
                  />
                  <span class="font-medium text-gray-200">{{ g.displayName }}</span>
                </td>
                <td class="px-4 py-3 text-right text-gray-300 font-mono">{{ g.lootedTotal }}</td>
                <td class="px-4 py-3 text-right text-yellow-400 font-mono">{{ g.lostTotal }}</td>
                <td class="px-4 py-3 text-right text-blue-400 font-mono">{{ g.depositedTotal }}</td>
                <td class="px-4 py-3 text-right font-bold font-mono" :class="g.balance > 0 ? 'text-red-400' : g.balance < 0 ? 'text-blue-400' : 'text-green-400'">
                  {{ g.balance > 0 ? '+' : '' }}{{ g.balance }}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </template>
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { useReportStore } from '@/store/reportStore';
import { getRenderUrl } from '@/controllers/reportController';
import PlayerCard from '@/components/PlayerCard.vue';

const route = useRoute();
const store = useReportStore();

const filterOpts = [
  { label: 'All',        value: 'all'        as const },
  { label: 'Unresolved', value: 'unresolved' as const },
  { label: 'Resolved',   value: 'resolved'   as const },
];

onMounted(() => store.load(route.params.id as string));
</script>
