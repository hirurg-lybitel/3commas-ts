import { createRequest, pathSegment } from './transport';
import type {
  APIOptions,
  HttpMethod,
  Request,
  RequestOptions,
} from './transport';
import type * as T from './types';

export { APIError } from './transport';
export type {
  APIOptions,
  HttpMethod,
  JsonValue,
  QueryValue,
  RequestOptions,
} from './transport';
export type * from './types';

export class API {
  readonly market;
  readonly profiles;
  readonly strategies;
  readonly signalBots;
  readonly dcaBots;
  readonly gridBots;

  readonly #request: Request;

  constructor(options: APIOptions) {
    const request = createRequest(options);
    this.#request = request;

    this.market = {
      listExchanges: (): Promise<T.Exchange[]> =>
        request('GET', '/open_api/exchanges'),
      listExchangeFamilies: (): Promise<string[]> =>
        request('GET', '/open_api/exchanges/families'),
      listMarkets: (query?: T.ExchangeFilter): Promise<T.MarketsByExchange> =>
        request('GET', '/open_api/markets', { query }),
    };

    this.profiles = {
      create: (body: T.CreateProfile): Promise<T.ProfileSaved> =>
        request('POST', '/open_api/api_profiles/create', { body }),
      edit: (code: string, body: T.EditProfile): Promise<T.ProfileSaved> =>
        request('PATCH', `/open_api/api_profiles/${pathSegment(code)}/edit`, {
          body,
        }),
      delete: (code: string): Promise<T.ActionAccepted> =>
        request('DELETE', `/open_api/api_profiles/${pathSegment(code)}/delete`),
      list: (query?: T.ProfileQuery): Promise<T.Page<T.ApiProfile>> =>
        request('GET', '/open_api/api_profiles', { query }),
    };

    this.strategies = {
      create: (body: T.CreateStrategy): Promise<T.NewStrategy> =>
        request('POST', '/open_api/strategies/trade', { body }),
      get: (id: string): Promise<T.Strategy> =>
        request('GET', `/open_api/strategies/${pathSegment(id)}`),
      edit: (id: string, body: T.EditStrategy): Promise<T.ActionAccepted> =>
        request('PATCH', `/open_api/strategies/${pathSegment(id)}/edit`, {
          body,
        }),
      cancel: (id: string): Promise<T.ActionAccepted> =>
        request('DELETE', `/open_api/strategies/${pathSegment(id)}/cancel`),
      closeAtMarket: (id: string): Promise<T.ActionAccepted> =>
        request(
          'DELETE',
          `/open_api/strategies/${pathSegment(id)}/market_close`,
        ),
      enterAtMarket: (id: string): Promise<T.ActionAccepted> =>
        request('PUT', `/open_api/strategies/${pathSegment(id)}/market_enter`),
      swing: (id: string, body?: T.SwingStrategy): Promise<T.ActionAccepted> =>
        request('POST', `/open_api/strategies/${pathSegment(id)}/swing`, {
          body,
        }),
      listLive: (query?: T.StrategyQuery): Promise<T.Page<T.Strategy>> =>
        request('GET', '/open_api/strategies/live', { query }),
      getScaleData: (id: string): Promise<T.ScaleData> =>
        request('GET', `/open_api/strategies/${pathSegment(id)}/scale`),
      listHistory: (query?: T.StrategyQuery): Promise<T.Page<T.Strategy>> =>
        request('GET', '/open_api/strategies/history', { query }),
      scale: (id: string, body: T.ScalePosition): Promise<T.ActionAccepted> =>
        request('POST', `/open_api/strategies/${pathSegment(id)}/scale`, {
          body,
        }),
      listHistoryOrders: (
        profileStrategyId: string,
        query?: T.PaginationQuery,
      ): Promise<T.Page<T.StrategyOrder>> =>
        request(
          'GET',
          `/open_api/strategies/history/orders/${pathSegment(profileStrategyId)}`,
          { query },
        ),
    };

    this.signalBots = {
      create: (body: T.SaveSignalBot): Promise<T.SignalBotSaved> =>
        request('POST', '/open_api/signal_bots/create', { body }),
      edit: (code: string, body: T.SaveSignalBot): Promise<T.SignalBotSaved> =>
        request('PATCH', `/open_api/signal_bots/${pathSegment(code)}/edit`, {
          body,
        }),
      delete: (code: string): Promise<T.ActionAccepted> =>
        request('DELETE', `/open_api/signal_bots/${pathSegment(code)}/delete`),
      get: (code: string): Promise<T.SignalBotDetails> =>
        request('GET', `/open_api/signal_bots/${pathSegment(code)}`),
      list: (query?: T.PaginationQuery): Promise<T.Page<T.SignalBot>> =>
        request('GET', '/open_api/signal_bots', { query }),
      start: (code: string): Promise<T.SignalBotAction> =>
        request('POST', `/open_api/signal_bots/${pathSegment(code)}/start`),
      stop: (code: string, body: T.StopSignalBot): Promise<T.SignalBotAction> =>
        request('POST', `/open_api/signal_bots/${pathSegment(code)}/stop`, {
          body,
        }),
      closeAllPositions: (code: string): Promise<T.ActionAccepted> =>
        request('POST', `/open_api/signal_bots/${pathSegment(code)}/close-all`),
      listLivePositions: (
        code: string,
        query?: T.BotPositionQuery,
      ): Promise<T.BotLivePositions> =>
        request('GET', `/open_api/signal_bots/${pathSegment(code)}/positions`, {
          query,
        }),
      listPositionHistory: (
        code: string,
        query?: T.PaginationQuery,
      ): Promise<T.Page<T.BotPosition>> =>
        request(
          'GET',
          `/open_api/signal_bots/${pathSegment(code)}/positions/history`,
          { query },
        ),
      listSignalLogs: (
        code: string,
        query?: T.BotLogQuery,
      ): Promise<T.Page<T.SignalLog>> =>
        request('GET', `/open_api/signal_bots/${pathSegment(code)}/logs`, {
          query,
        }),
      getDailyStats: (
        code: string,
        query?: T.BotStatsQuery,
      ): Promise<T.BotDailyStats> =>
        request('GET', `/open_api/signal_bots/${pathSegment(code)}/stats`, {
          query,
        }),
      getAlertTemplates: (code: string): Promise<T.SignalBotAlerts> =>
        request('GET', `/open_api/signal_bots/${pathSegment(code)}/alerts`),
    };

    this.dcaBots = {
      create: (body: T.SaveDcaBot): Promise<T.DcaBotSaved> =>
        request('POST', '/open_api/dca_bots/create', { body }),
      edit: (code: string, body: T.SaveDcaBot): Promise<T.DcaBotSaved> =>
        request('PATCH', `/open_api/dca_bots/${pathSegment(code)}/edit`, {
          body,
        }),
      delete: (code: string): Promise<T.ActionAccepted> =>
        request('DELETE', `/open_api/dca_bots/${pathSegment(code)}/delete`),
      get: (code: string): Promise<T.DcaBot> =>
        request('GET', `/open_api/dca_bots/${pathSegment(code)}`),
      list: (query?: T.BotFilters): Promise<T.Page<T.DcaBot>> =>
        request('GET', '/open_api/dca_bots', { query }),
      switchPause: (
        code: string,
        body?: T.SwitchDcaBotPause,
      ): Promise<{ paused: boolean }> =>
        request(
          'POST',
          `/open_api/dca_bots/${pathSegment(code)}/switch-pause`,
          { body },
        ),
      closeAllPositions: (code: string): Promise<T.ActionAccepted> =>
        request('POST', `/open_api/dca_bots/${pathSegment(code)}/close-all`),
      listLivePositions: (
        code: string,
        query?: T.BotPositionQuery,
      ): Promise<T.BotLivePositions> =>
        request('GET', `/open_api/dca_bots/${pathSegment(code)}/positions`, {
          query,
        }),
      listPositionHistory: (
        code: string,
        query?: T.PaginationQuery,
      ): Promise<T.Page<T.BotPosition>> =>
        request(
          'GET',
          `/open_api/dca_bots/${pathSegment(code)}/positions/history`,
          { query },
        ),
    };

    this.gridBots = {
      create: (body: T.SaveGridBot): Promise<T.GridBotSaved> =>
        request('POST', '/open_api/grid_bots/create', { body }),
      edit: (code: string, body: T.SaveGridBot): Promise<T.GridBotSaved> =>
        request('PATCH', `/open_api/grid_bots/${pathSegment(code)}/edit`, {
          body,
        }),
      delete: (code: string): Promise<T.ActionAccepted> =>
        request('DELETE', `/open_api/grid_bots/${pathSegment(code)}/delete`),
      get: (code: string): Promise<T.GridBot> =>
        request('GET', `/open_api/grid_bots/${pathSegment(code)}`),
      list: (query?: T.BotFilters): Promise<T.Page<T.GridBot>> =>
        request('GET', '/open_api/grid_bots', { query }),
      stop: (
        code: string,
        body: T.StopGridBot,
      ): Promise<{ stopped: boolean }> =>
        request('POST', `/open_api/grid_bots/${pathSegment(code)}/stop`, {
          body,
        }),
      restart: (code: string): Promise<{ restarted: true }> =>
        request('POST', `/open_api/grid_bots/${pathSegment(code)}/restart`),
      closeAllPositions: (code: string): Promise<T.ActionAccepted> =>
        request('POST', `/open_api/grid_bots/${pathSegment(code)}/close-all`),
      listLivePositions: (
        code: string,
        query?: T.BotPositionQuery,
      ): Promise<T.BotLivePositions> =>
        request('GET', `/open_api/grid_bots/${pathSegment(code)}/positions`, {
          query,
        }),
      listPositionHistory: (
        code: string,
        query?: T.PaginationQuery,
      ): Promise<T.Page<T.BotPosition>> =>
        request(
          'GET',
          `/open_api/grid_bots/${pathSegment(code)}/positions/history`,
          { query },
        ),
      listSignalLogs: (
        code: string,
        query?: T.BotLogQuery,
      ): Promise<T.Page<T.SignalLog>> =>
        request('GET', `/open_api/grid_bots/${pathSegment(code)}/logs`, {
          query,
        }),
      getAlertTemplates: (code: string): Promise<T.GridBotAlerts> =>
        request('GET', `/open_api/grid_bots/${pathSegment(code)}/alerts`),
    };
  }

  customRequest<T = unknown>(
    method: HttpMethod,
    path: string,
    options?: RequestOptions,
  ): Promise<T> {
    return this.#request<T>(method, path, options);
  }
}
