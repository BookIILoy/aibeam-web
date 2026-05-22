<template>
  <div
    v-for="tile in tiles"
    :key="tile.key"
    class="item-wrap"
    :class="{ 'opacity-40': tile.dim }"
  >
    <div class="relative w-14 h-14">
      <img
        v-if="imgUrl"
        :src="imgUrl"
        :alt="item.displayName"
        class="w-14 h-14 rounded-lg bg-gray-800 object-cover"
        :class="tile.ring"
        loading="lazy"
        @error="(e) => (e.target as HTMLImageElement).classList.add('opacity-0')"
      />
      <div
        v-else
        class="w-14 h-14 rounded-lg bg-gray-800 flex items-center justify-center text-gray-500 text-[9px] text-center leading-tight px-1"
        :class="tile.ring"
      >
        {{ item.baseItemId.slice(0, 12) }}
      </div>

      <span
        v-if="tile.icon"
        class="absolute -top-1 -left-1 text-xs leading-none select-none"
      >{{ tile.icon }}</span>

      <span
        v-if="tile.badge != null"
        class="absolute -bottom-1 -right-1 text-white text-[10px] font-bold rounded-full min-w-[1.15rem] h-[1.15rem] flex items-center justify-center px-1 border-2 border-gray-950 leading-none select-none"
        :class="tile.badgeBg"
      >{{ tile.badge }}</span>
    </div>

    <!-- Tooltip -->
    <div class="tooltip text-xs">
      <template v-if="item.isTradeDeposit">
        <p class="text-[10px] font-semibold text-blue-400 mb-1">🤝 Deposited for guild (via trade)</p>
        <p class="font-semibold text-gray-100 mb-1 break-words">{{ item.displayName }}</p>
        <div class="grid grid-cols-2 gap-x-4 gap-y-0.5">
          <span class="text-gray-400">Deposited</span><span class="text-right text-blue-400">{{ item.deposited }}</span>
        </div>
      </template>
      <template v-else>
        <p class="font-semibold text-gray-100 mb-1 break-words">{{ item.displayName }}</p>
        <p class="font-mono text-[9px] text-gray-400 mb-2 break-all">{{ imgId || item.baseItemId }}</p>
        <div class="grid grid-cols-2 gap-x-4 gap-y-0.5">
          <span class="text-gray-400">Looted</span>    <span class="text-right text-gray-200">{{ item.looted }}</span>
          <span class="text-gray-400">Lost</span>      <span class="text-right text-yellow-400">{{ item.lost }}</span>
          <span class="text-gray-400">Deposited</span> <span class="text-right text-blue-400">{{ item.deposited }}</span>
          <span class="text-gray-400 border-t border-gray-700 pt-1 mt-1">Balance</span>
          <span class="text-right font-bold border-t border-gray-700 pt-1 mt-1" :class="balClass">{{ balSign }}{{ item.balance }}</span>
        </div>
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import type { ItemLedger } from '@/models/report';
import { getRenderUrl } from '@/controllers/reportController';

const props = defineProps<{ item: ItemLedger }>();

const imgId = computed(() =>
  (/^T\d+_/i.test(props.item.richItemId ?? '') ? props.item.richItemId : null)
  ?? (/^T\d+_/i.test(props.item.baseItemId) ? props.item.baseItemId : null)
);

const imgUrl = computed(() => getRenderUrl(imgId.value));

const balSign  = computed(() => props.item.balance > 0 ? '+' : '');
const balClass = computed(() =>
  props.item.balance > 0 ? 'text-red-400' : props.item.balance < 0 ? 'text-blue-400' : 'text-green-400'
);

interface Tile {
  key: string;
  ring: string;
  dim: boolean;
  badge: string | null;
  badgeBg: string;
  icon: string | null;
}

const tiles = computed<Tile[]>(() => {
  const item = props.item;
  const result: Tile[] = [];

  const makeTile = (ring: string, dim: boolean, count: number, icon: string | null = null): Tile => {
    const badgeBg = ring.includes('red') ? 'bg-red-600' : ring.includes('blue') ? 'bg-blue-600' : 'bg-gray-600';
    return { key: `${ring}-${count}-${icon}`, ring, dim, badge: `×${count}`, badgeBg, icon };
  };

  if (item.isTradeDeposit) {
    if (item.deposited > 0) result.push(makeTile('ring-2 ring-blue-400/50', true, item.deposited, '🤝'));
    return result;
  }

  const red = Math.max(0, item.balance);
  if (red                 > 0) result.push(makeTile('ring-2 ring-red-500/80',  false, red,                null));
  if (item.deposited      > 0) result.push(makeTile('', true,  item.deposited,      null));
  if (item.tradeReturned  > 0) result.push(makeTile('ring-2 ring-blue-400/80', false, item.tradeReturned, null));
  if (item.lost           > 0) result.push(makeTile('', true,  item.lost,           '💀'));

  return result;
});
</script>
