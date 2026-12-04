import type { JsonValue } from './transport';

export type ListFilter<T extends string = string> = T | readonly T[];
export type PaginationQuery = { page?: number; limit?: number };
export type Page<T> = {
  pagination: { page: number; limit: number; total: number; pages: number };
  items: T[];
};

export type ExchangeFilter = { exchanges?: ListFilter };
export type Exchange = { code: string; name: string };
export type Market = {
  code: string;
  viewSymbol: string;
  expiry: number | null;
  currencies: { base: string; quote: string };
  type: 'spot' | 'future';
  ask?: number | null;
  bid?: number | null;
  last?: number | null;
};
export type MarketsByExchange = Record<string, Market[]>;

export type ProfileStatus = 'active' | 'no_assets' | 'error' | 'disabled';
export type ProfileQuery = PaginationQuery &
  ExchangeFilter & {
    apiProfiles?: ListFilter;
    statuses?: ListFilter<ProfileStatus>;
  };
export type AssetBalance = { free: number; used: number; total: number };
export type ApiProfile = {
  exchange: Exchange;
  code: string;
  masterCode: string;
  status: ProfileStatus;
  name: string;
  demo: boolean;
  balance: {
    assets: Record<string, AssetBalance> | null;
    collateral: AssetBalance | null;
  };
};
export type CreateProfile = {
  api: string;
  secret?: string | null;
  name: string;
  exchangeFamily: string;
  marginMode?: 'cross' | 'isolated';
  tradeMode?: 'auto' | 'one_way_mode' | 'hedge_mode';
  password?: string | null;
  applicationId?: string | null;
  paperTrading?: boolean;
};
export type EditProfile = Partial<CreateProfile>;
export type ProfileSaved = {
  code: number | string;
  result: {
    info: string;
    masterCode: string;
    exchanges: Record<
      string,
      {
        code: string;
        status: ProfileStatus;
        assets: Record<string, AssetBalance> | null;
        exchangeResponse: JsonValue;
      }
    >;
  };
};

export type EntryOrderType = 'market' | 'limit' | 'best_bid_ask_limit';
export type ExitOrderType = 'market' | 'best_bid_ask_limit';
export type EntryOrderSettings = {
  postOnly?: boolean;
  maxAttempts?: number;
  afterMaxAttemptsReached?: 'cancel' | 'market';
  maxChaseDistance?: number | null;
};
export type ExitOrderSettings = { postOnly?: boolean };
export type AmountType = 'base' | 'quote' | 'contracts' | '$' | 'percents';
export type PriceBasis = 'entry_order' | 'average_price';
export type TakeProfit = {
  price?: number | null;
  priceDeviation?: number | null;
  portfolio: number;
};
export type AveragingSettings = {
  extraOrderCount?: number | null;
  extraOrderDeviation?: number | null;
  extraOrderVolumeMultiplier?: number | null;
  extraOrderDeviationMultiplier?: number | null;
  extraOrderCostAveraging?: 'base' | 'quote' | null;
  extraOrderType?: 'market' | 'limit' | null;
  applyDcaForFirstSafetyOrder?: boolean;
};

export type EditStrategy = AveragingSettings & {
  takeProfitOrderType?: ExitOrderType;
  bestBidAskLimitTakeProfitOrderTypeSettings?: ExitOrderSettings | null;
  takeProfits?: readonly TakeProfit[] | null;
  takeProfitBaseOn?: PriceBasis;
  stopLossOrderType?: ExitOrderType;
  bestBidAskLimitStopLossOrderTypeSettings?: ExitOrderSettings | null;
  stopLossPrice?: number | null;
  stopLossBaseOn?: PriceBasis;
  stopLossMovePrice?: number | null;
  stopLossMoveExecutePrice?: number | null;
  trailingStopActivation?: number | null;
  trailingStopExecute?: number | null;
  reduceOnly?: boolean;
  placeConditionalOrdersOnExchange?: boolean;
};
export type CreateStrategy = EditStrategy & {
  clientId?: string;
  exchangeCode: string;
  pairCode: string;
  profiles?: readonly { code: string; multiplier?: number }[];
  /** @deprecated Use profiles. */
  profilesCodes?: readonly string[];
  side: 'long' | 'short';
  orderType: EntryOrderType;
  bestBidAskLimitOrderTypeSettings?: EntryOrderSettings | null;
  amountPerTrade: number;
  amountPerTradeType: AmountType;
  amountPerTradeMultiplier?: number | null;
  price?: number;
  timeToLive?: number;
  leverage?: number;
  keepPositionOpen?: boolean;
  stopLoss?: number;
  stopLossMove?: number;
  stopLossMoveExecute?: number;
};
export type SwingStrategy = { clientId?: string };
export type ScalePosition = {
  amountPerTrade: number;
  amountPerTradeType: AmountType;
  orderType: ExitOrderType;
  action: 'scale_in' | 'scale_out';
  orderTypeSettings?: EntryOrderSettings;
};

export type StrategyStatus =
  | 'new'
  | 'entered'
  | 'completed'
  | 'canceled'
  | 'cancelling'
  | 'panic_exited'
  | 'panic_exiting'
  | 'unlinked'
  | 'failed';
export type StrategyQuery = PaginationQuery &
  ExchangeFilter & {
    apiProfiles?: ListFilter;
    statuses?: ListFilter<StrategyStatus>;
  };
export type NewStrategy = {
  strategyId: string;
  clientId: string | null;
  status: StrategyStatus;
};
export type StrategyOrder = {
  orderId: string;
  type: boolean;
  orderGroup:
    | 'entry'
    | 'entry_cancel'
    | 'exit_cancel'
    | 'exit'
    | 'extra'
    | 'scale_in'
    | 'scale_out';
  status: 'new' | 'canceled' | 'submitted' | 'opened' | 'completed' | 'failed';
  createdAt: string | null;
  updatedAt: string | null;
  price: number | null;
  amount: number | null;
  cost: number | null;
  volume: number | null;
  commission: number | null;
  commissionCost: number | null;
  commissionUSD: number | null;
  triggeredBy: string | null;
  errorTransKey: string | null;
  errorMessage: string | null;
};
export type ProfileStrategy = {
  profileStrategyId: string;
  profile: { code: string; name: string };
  status:
    | 'new'
    | 'entered'
    | 'cancelling'
    | 'canceled'
    | 'unlinked'
    | 'failed'
    | 'failing'
    | 'exiting'
    | 'completed';
  entryPrice: number;
  exitPrice: number | null;
  initialEntryAmount: number | null;
  multiplier: number | null;
  amount: number;
  exitAmount: number;
  cost: number;
  totalExitCost: number;
  entryVolume: number;
  exitVolume: number;
  entryCommission: number;
  exitCommission: number;
  entryCommissionCost: number;
  exitCommissionCost: number;
  entryCommissionUSD: number;
  exitCommissionUSD: number;
  profitLoss: number;
  exitPnl: number;
  info: string | null;
  errorTransKey: string | null;
  partialFill: number | null;
  trailingStopActivationPrice: number | null;
  trailingStopExecutePrice: number | null;
  issues: JsonValue;
  buyOrders: StrategyOrder[] | null;
  sellOrders: StrategyOrder[] | null;
};
export type Strategy = NewStrategy & {
  type: boolean;
  orderType: EntryOrderType;
  orderTypeSettings: EntryOrderSettings | null;
  takeProfitOrderType: ExitOrderType;
  takeProfitOrderTypeSettings: ExitOrderSettings | null;
  stopLossOrderType: ExitOrderType;
  stopLossOrderTypeSettings: ExitOrderSettings | null;
  strategyGroupType: 'classic' | 'dca';
  price: number;
  lastPrice: number | null;
  exchange: Exchange;
  pair: string;
  pairType: 'spot' | 'future';
  pairSymbols: Market['currencies'];
  portfolioType: 'fixed' | 'percents';
  portfolio: number;
  fixedAmount: number;
  initFixedAmount: number;
  initFixedAmountSymbol: AmountType;
  amountMultiplier: number;
  leverage: number;
  initialLeverage: number;
  totalEntryAmount: number;
  totalExitAmount: number;
  totalEntryCost: number;
  totalExitCost: number;
  totalEntryVolume: number;
  totalExitVolume: number;
  totalEntryCommission: number;
  totalExitCommission: number;
  totalEntryCommissionCost: number;
  totalExitCommissionCost: number;
  totalEntryCommissionVolume: number;
  totalExitCommissionVolume: number;
  totalProfitLoss: number;
  weightedProfitLoss: number | null;
  currentPosition: number;
  createdAt: string;
  updatedAt: string;
  enteredAt: string | null;
  takeProfits: {
    price: number;
    status: string;
    portfolio: number;
    hasExecutionErrors: boolean;
  }[];
  stopLoss: number | null;
  profileStrategies: ProfileStrategy[];
  [key: string]: unknown;
};

export type BotFilters = PaginationQuery &
  ExchangeFilter & {
    apiProfiles?: ListFilter;
    statuses?: ListFilter;
  };
export type BotPositionQuery = PaginationQuery;
export type BotLogQuery = PaginationQuery;
export type DcaBot = {
  id: number;
  code: string;
  name: string | null;
  status: 'active' | 'paused' | 'paused_with_unrealized';
  exchange: Exchange;
  pairs: Market[];
};
export type GridBot = {
  id: number;
  code: string;
  name: string | null;
  status: string;
  [key: string]: unknown;
};
export type SignalBot = {
  id: number;
  code: string;
  signalCode: string;
  name: string | null;
  time: string;
  status: 'active' | 'exit_only' | 'disabled';
  exchanges: Record<string, JsonValue>;
};
export type BotIndicator = {
  type: 'rsi' | 'macd' | 'bb' | 'price_change';
  timeframe?: number;
  condition?:
    'less_than' | 'greater_than' | 'crossing_down' | 'crossing_up' | null;
  trigger?: 'upper' | 'lower' | 'greater_0' | 'less_0' | null;
  period?: number;
  rsiValue?: number;
  rsiOppositeValue?: number | null;
  fastPeriod?: number;
  slowPeriod?: number;
  signalPeriod?: number;
  stdDev?: number;
  priceDeviation?: number;
  advancedIndicators?: boolean;
};
type BotOrderSettings = {
  orderType?: EntryOrderType;
  orderTypeSettings?: EntryOrderSettings | null;
  takeProfitBaseOn?: PriceBasis;
  takeProfitOrderType?: ExitOrderType;
  takeProfitOrderTypeSettings?: ExitOrderSettings | null;
  stopLoss?: number | null;
  stopLossBaseOn?: PriceBasis;
  stopLossOrderType?: ExitOrderType;
  stopLossOrderTypeSettings?: ExitOrderSettings | null;
  stopLossMove?: number | null;
  stopLossMoveExecute?: number | null;
  trailingStopActivation?: number | null;
  trailingStopExecute?: number | null;
};
export type SaveDcaBot = BotOrderSettings &
  AveragingSettings & {
    name: string;
    exchangeCode: string;
    pairsCodes: readonly string[];
    profilesCodes: readonly string[];
    dcaTradingType: 'long' | 'short' | 'both';
    amountPerTrade: number;
    amountPerTradeType?: Exclude<AmountType, 'contracts'>;
    amountPerTradeMultiplier?: number | null;
    entrySignalCondition?: string;
    indicators?: readonly BotIndicator[];
    extraOrderCount: number;
    extraOrderDeviation: number;
    extraOrderVolumeMultiplier: number;
    extraOrderDeviationMultiplier: number;
    takeProfits: readonly [{ priceDeviation: number; portfolio: 1 }];
    priceDeviation?: number | null;
    maxOpenPositions?: number | null;
    leverage?: number | null;
    exchangeLeverage?: number | null;
    maxRequiredAmount?: string | null;
  };
export type SaveGridBot = {
  name: string;
  exchangeCode: string;
  pairCode: string;
  profilesCodes: readonly string[];
  gridMarket?: 'spot' | 'derivative';
  gridType: 'interval' | 'infinite';
  gridMethod: 'classic' | 'two_way';
  gridTradingType: 'long' | 'short' | 'neutral' | 'two_way';
  midPrice: number;
  highPrice?: number | null;
  lowPrice?: number | null;
  gridPercentStep: number;
  investmentBase?: number | null;
  investmentRef?: number | null;
  amountPerTrade: number;
  amountPerTradeType: 'quote' | 'percents';
  amountPerTradeMultiplier?: number | null;
  leverage?: number | null;
  exchangeLeverage?: number | null;
  signalCode?: string | null;
  signalSource?: string | null;
  startCondition?: 'immediate' | 'indicator' | 'webhook_alert';
  stopCondition:
    | 'stop_only'
    | 'stop_and_close_all'
    | 'stop_and_close_all_and_convert_to_profit_currency';
  profitCurrencyType: 'base' | 'quote';
  takeProfit?: number | null;
  takeProfitOrderType?: ExitOrderType;
  takeProfitOrderTypeSettings?: ExitOrderSettings | null;
  stopLoss?: number | null;
  stopLossPnlCompareType?: 'total' | 'unrealized';
  trailingStopActivation?: number | null;
  trailingStopExecute?: number | null;
  trailingStopPnlCompareType?: 'total' | 'unrealized';
  strategyProfitCondition?: 'take_profit' | 'trailing_stop';
  strategyStopLossFixedPercentRatio?: number | null;
  stopOnOutOfGrid?: boolean;
  pumpProtection?: boolean;
  pumpProtectionOrderType?: 'market' | 'limit';
  maxRequiredAmount?: string | null;
  indicators?: Partial<
    Record<BotIndicator['type'], Omit<BotIndicator, 'type'>>
  > | null;
};
export type SaveSignalBot = BotOrderSettings &
  AveragingSettings & {
    name: string;
    about?: string | null;
    time: string;
    exchanges: Readonly<
      Record<
        string,
        {
          profiles: readonly { code: string; multiplier?: number }[];
          pairsCodes: readonly string[];
          leverage?: number;
          leverageBy?: 'value' | 'cost';
        }
      >
    >;
    multipleEntries: boolean;
    dynamicPair: boolean;
    swingTrade: boolean;
    maxOpenPositions?: number | null;
    alertSettingsType: 'message' | 'base_json' | 'advanced_json';
    signalSource: string;
    /** @deprecated Signal simulation is deprecated by 3Commas. */
    simulateSignal?: 'long' | 'short' | 'wait';
    maxCapitalUsdCents?: number | null;
    amountPerTrade?: number;
    amountPerTradeType?: AmountType;
    limitOrderPriceType?: 'bid' | 'ask' | 'last' | null;
    limitOrderPriceDeviation?: number | null;
    limitOrderPriceDeviationType?: 'quote' | 'percents' | null;
    timeToLive?: number | null;
    takeProfits?: readonly TakeProfit[];
    reduceOnly?: boolean;
    keepPositionOpen?: boolean;
    placeConditionalOrdersOnExchange?: boolean;
  };
export type ActionAccepted = JsonValue | void;

type JsonObject = { [key: string]: JsonValue | undefined };

export type ScaleData = JsonObject & {
  ticker?: { ask?: number | null; bid?: number | null; last?: number | null };
};
export type SignalBotSaved = JsonObject;
export type SignalBotDetails = SignalBot & Partial<SaveSignalBot>;
export type SignalBotAction = JsonObject & { status?: SignalBot['status'] };
export type StopSignalBot = JsonObject;
export type DcaBotSaved = SaveDcaBot;
export type GridBotSaved = JsonObject;
export type StopGridBot = {
  stopCondition: SaveGridBot['stopCondition'];
  awaitStartSignal?: boolean;
};
export type SwitchDcaBotPause = {
  stopCondition?: 'stop_only' | 'stop_and_close_all';
};
export type BotPosition = JsonObject & {
  strategyId?: string;
  status?: string;
  currentPosition?: number | null;
  price?: number | null;
};
export type BotLivePositions = BotPosition[] | Page<BotPosition>;
export type SignalLog = {
  createdAt: string;
  updatedAt: string;
  message: string;
  comment: string | null;
  status: string;
};
export type BotStatsQuery = { period?: 'week' | 'month' | 'all' };
export type BotDailyStats = JsonObject | JsonValue[];
export type SignalBotAlerts = {
  webhookUrl: string;
  alerts: Record<
    string,
    { codes: Record<string, string>; [key: string]: JsonValue }
  >;
};
export type GridBotAlerts = {
  webhookUrl: string;
  startExample: JsonObject;
  stopExample: JsonObject;
};
