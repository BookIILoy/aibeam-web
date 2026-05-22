<template>
  <div class="border rounded-xl overflow-visible mb-3" :class="cardClass">
    <div class="flex items-center justify-between px-4 py-3 border-b border-white/5">
      <div class="flex items-center gap-2 flex-wrap">
        <span class="font-semibold text-base" :class="nameColor">
          {{ statusInfo.icon }} {{ player.playerName }}
        </span>
        <span v-if="missingCount > 0" class="text-sm text-gray-400">(Missing: {{ missingCount }})</span>
      </div>
      <span class="text-xs font-semibold px-2 py-0.5 rounded-full" :class="badgeClass">
        {{ statusInfo.label }}
      </span>
    </div>
    <div class="px-4 py-3 flex flex-wrap gap-3">
      <ItemTile v-for="item in sortedItems" :key="item.baseKey" :item="item" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import type { PlayerSummary } from '@/models/report';
import { resolvePlayerStatus, countMissing } from '@/controllers/reportController';
import ItemTile from './ItemTile.vue';

const props = defineProps<{ player: PlayerSummary }>();

const statusInfo  = computed(() => resolvePlayerStatus(props.player));
const missingCount = computed(() => countMissing(props.player));

const colorMap = {
  red:    { name: 'text-red-400',    badge: 'bg-red-900/60 text-red-300 border border-red-700/40',       card: 'border-red-900/50 bg-red-950/20'       },
  yellow: { name: 'text-amber-400',  badge: 'bg-yellow-900/60 text-yellow-300 border border-yellow-700/40', card: 'border-yellow-900/40 bg-yellow-950/10' },
  green:  { name: 'text-green-400',  badge: 'bg-green-900/60 text-green-300 border border-green-700/40',  card: 'border-gray-800 bg-gray-900'           },
  blue:   { name: 'text-blue-400',   badge: 'bg-blue-900/60 text-blue-300 border border-blue-700/40',     card: 'border-blue-900/40 bg-blue-950/10'     },
};

const nameColor  = computed(() => colorMap[statusInfo.value.color].name);
const badgeClass = computed(() => colorMap[statusInfo.value.color].badge);
const cardClass  = computed(() => colorMap[statusInfo.value.color].card);

function itemPriority(item: import('@/models/report').ItemLedger): number {
  if (item.balance > 0)                                return 0;
  if (item.deposited > 0 && !item.isTradeDeposit)      return 1;
  if (item.isTradeDeposit || item.tradeReturned > 0)   return 2;
  if (item.lost > 0)                                   return 3;
  return 4;
}

const sortedItems = computed(() =>
  [...props.player.items].sort(
    (a, b) => itemPriority(a) - itemPriority(b) || a.displayName.localeCompare(b.displayName)
  )
);
</script>
