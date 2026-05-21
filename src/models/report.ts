export interface ItemLedger {
  baseKey: string;
  displayName: string;
  baseItemId: string;
  richItemId: string | null;
  looted: number;
  lost: number;
  deposited: number;
  balance: number;
  hasLost: boolean;
  tradeReturned: number;
  earliestLootTimestamp: string | null;
  isTradeDeposit?: boolean;
}

export interface PlayerSummary {
  playerName: string;
  items: ItemLedger[];
  hasAnyLost: boolean;
  hasUnresolved: boolean;
  hasAnyTrade: boolean;
}

export interface GlobalItemSummary {
  displayName: string;
  baseItemId: string;
  richItemId: string | null;
  lootedTotal: number;
  lostTotal: number;
  depositedTotal: number;
  balance: number;
}

export interface ReportData {
  allPlayers: PlayerSummary[];
  memberFiltered: boolean;
  guildItemSummary: GlobalItemSummary[];
  createdAt: number;
}

export type PlayerStatus = 'unresolved' | 'death' | 'trade' | 'over' | 'resolved';

export interface PlayerStatusInfo {
  status: PlayerStatus;
  label: string;
  color: 'red' | 'yellow' | 'green' | 'blue';
  icon: string;
}
