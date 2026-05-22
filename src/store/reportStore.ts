import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import type { ReportData, PlayerSummary } from '@/models/report';
import { fetchReport } from '@/services/reportService';
import { filterPlayers } from '@/controllers/reportController';

export const useReportStore = defineStore('report', () => {
  const report   = ref<ReportData | null>(null);
  const loading  = ref(false);
  const error    = ref<string | null>(null);
  const search   = ref('');
  const showOnly = ref<'all' | 'unresolved' | 'resolved'>('all');

  const filteredPlayers = computed<PlayerSummary[]>(() => {
    if (!report.value) return [];
    let players = filterPlayers(report.value.allPlayers, search.value);
    if (showOnly.value === 'unresolved') players = players.filter(p => p.hasUnresolved || p.hasAnyLost);
    if (showOnly.value === 'resolved')   players = players.filter(p => !p.hasUnresolved);
    return players;
  });

  const unresolvedCount = computed(() =>
    report.value?.allPlayers.filter(p => p.hasUnresolved || p.hasAnyLost).length ?? 0
  );

  const tradeCount = computed(() =>
    report.value?.allPlayers.filter(p => !p.hasUnresolved && !p.hasAnyLost && p.hasAnyTrade).length ?? 0
  );

  async function load(id: string) {
    loading.value = true;
    error.value   = null;
    try {
      report.value = await fetchReport(id);
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Unknown error';
    } finally {
      loading.value = false;
    }
  }

  return { report, loading, error, search, showOnly, filteredPlayers, unresolvedCount, tradeCount, load };
});
