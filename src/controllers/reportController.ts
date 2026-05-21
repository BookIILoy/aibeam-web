import type { PlayerSummary, PlayerStatusInfo } from '@/models/report';

const ALBION_RENDER = 'https://render.albiononline.com/v1/item';

export function getRenderUrl(itemId: string | null): string | null {
  if (!itemId || !/^T\d+_/i.test(itemId)) return null;
  return `${ALBION_RENDER}/${itemId}.png`;
}

export function resolvePlayerStatus(player: PlayerSummary): PlayerStatusInfo {
  if (player.hasUnresolved && player.hasAnyLost)
    return { status: 'unresolved', label: 'Missing + Death', color: 'red',    icon: '🔴' };
  if (player.hasUnresolved)
    return { status: 'unresolved', label: 'Missing',         color: 'red',    icon: '🔴' };
  if (player.hasAnyLost)
    return { status: 'death',      label: 'Resolved (Death)',color: 'yellow', icon: '💀' };
  if (player.hasAnyTrade)
    return { status: 'trade',      label: 'Resolved (Trade)',color: 'blue',   icon: '🔵' };

  const overDeposited = player.items.some(i => i.balance < 0);
  if (overDeposited)
    return { status: 'over',       label: 'Over-Deposited',  color: 'blue',   icon: '🔵' };

  return   { status: 'resolved',   label: 'Resolved',        color: 'green',  icon: '✅' };
}

export function countMissing(player: PlayerSummary): number {
  return player.items.reduce((sum, i) => sum + Math.max(0, i.balance), 0);
}

export function filterPlayers(players: PlayerSummary[], query: string): PlayerSummary[] {
  const q = query.trim().toLowerCase();
  if (!q) return players;
  return players.filter(p => p.playerName.toLowerCase().includes(q));
}
