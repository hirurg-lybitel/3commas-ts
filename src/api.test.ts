import axios from 'axios';
import { createServer } from 'node:http';
import { createHmac } from 'node:crypto';
import type { AddressInfo } from 'node:net';
import { API, APIError } from './index';
import type {
  CreateProfile,
  CreateStrategy,
  SaveDcaBot,
  SaveGridBot,
  SaveSignalBot,
  ScalePosition,
  StopGridBot,
} from './index';

const identifier = 'code /é';
const profile: CreateProfile = {
  api: 'exchange-key',
  name: 'Paper',
  exchangeFamily: 'BINANCE',
  paperTrading: true,
};
const profileEdit = { name: 'Étude' };
const strategyEdit = { stopLossPrice: 100.25 };
const trade: CreateStrategy = {
  exchangeCode: 'BINANCE',
  pairCode: 'BTCUSDT',
  profiles: [{ code: 'paper', multiplier: 1 }],
  side: 'long',
  orderType: 'market',
  amountPerTrade: 10,
  amountPerTradeType: 'quote',
};
const scale: ScalePosition = {
  amountPerTrade: 1,
  amountPerTradeType: 'base',
  action: 'scale_in',
  orderType: 'market',
};
const dcaBot: SaveDcaBot = {
  name: 'DCA',
  exchangeCode: 'BINANCE',
  pairsCodes: ['BTCUSDT'],
  profilesCodes: ['paper'],
  dcaTradingType: 'long',
  amountPerTrade: 10,
  extraOrderCount: 1,
  extraOrderDeviation: 0.02,
  extraOrderVolumeMultiplier: 1,
  extraOrderDeviationMultiplier: 1,
  takeProfits: [{ priceDeviation: 0.01, portfolio: 1 }],
};
const gridBot: SaveGridBot = {
  name: 'Grid',
  exchangeCode: 'BINANCE',
  pairCode: 'BTCUSDT',
  profilesCodes: ['paper'],
  gridType: 'interval',
  gridMethod: 'classic',
  gridTradingType: 'long',
  midPrice: 100,
  gridPercentStep: 0.01,
  amountPerTrade: 10,
  amountPerTradeType: 'quote',
  stopCondition: 'stop_only',
  profitCurrencyType: 'quote',
};
const gridStop: StopGridBot = {
  stopCondition: 'stop_only',
  awaitStartSignal: false,
};
const signalBot: SaveSignalBot = {
  name: 'Signal',
  time: '5M',
  exchanges: {
    BINANCE: { profiles: [{ code: 'paper' }], pairsCodes: ['BTCUSDT'] },
  },
  multipleEntries: false,
  dynamicPair: false,
  swingTrade: false,
  alertSettingsType: 'advanced_json',
  signalSource: 'trading_view',
};
const signalStop = {};

type OperationCase = [
  name: string,
  method: string,
  url: string,
  call: (api: API) => Promise<unknown>,
  body?: unknown,
];

const operations: OperationCase[] = [
  [
    'market.listExchanges',
    'GET',
    '/open_api/exchanges',
    (api: API) => api.market.listExchanges(),
  ],
  [
    'market.listExchangeFamilies',
    'GET',
    '/open_api/exchanges/families',
    (api: API) => api.market.listExchangeFamilies(),
  ],
  [
    'market.listMarkets',
    'GET',
    '/open_api/markets?exchanges=BINANCE%2COKEX',
    (api: API) => api.market.listMarkets({ exchanges: ['BINANCE', 'OKEX'] }),
  ],
  [
    'profiles.create',
    'POST',
    '/open_api/api_profiles/create',
    (api: API) => api.profiles.create(profile),
    profile,
  ],
  [
    'profiles.edit',
    'PATCH',
    '/open_api/api_profiles/code%20%2F%C3%A9/edit',
    (api: API) => api.profiles.edit(identifier, profileEdit),
    profileEdit,
  ],
  [
    'profiles.delete',
    'DELETE',
    '/open_api/api_profiles/code%20%2F%C3%A9/delete',
    (api: API) => api.profiles.delete(identifier),
  ],
  [
    'profiles.list',
    'GET',
    '/open_api/api_profiles?limit=2',
    (api: API) => api.profiles.list({ limit: 2 }),
  ],
  [
    'strategies.create',
    'POST',
    '/open_api/strategies/trade',
    (api: API) => api.strategies.create(trade),
    trade,
  ],
  [
    'strategies.get',
    'GET',
    '/open_api/strategies/code%20%2F%C3%A9',
    (api: API) => api.strategies.get(identifier),
  ],
  [
    'strategies.edit',
    'PATCH',
    '/open_api/strategies/code%20%2F%C3%A9/edit',
    (api: API) => api.strategies.edit(identifier, strategyEdit),
    strategyEdit,
  ],
  [
    'strategies.cancel',
    'DELETE',
    '/open_api/strategies/code%20%2F%C3%A9/cancel',
    (api: API) => api.strategies.cancel(identifier),
  ],
  [
    'strategies.closeAtMarket',
    'DELETE',
    '/open_api/strategies/code%20%2F%C3%A9/market_close',
    (api: API) => api.strategies.closeAtMarket(identifier),
  ],
  [
    'strategies.enterAtMarket',
    'PUT',
    '/open_api/strategies/code%20%2F%C3%A9/market_enter',
    (api: API) => api.strategies.enterAtMarket(identifier),
  ],
  [
    'strategies.swing',
    'POST',
    '/open_api/strategies/code%20%2F%C3%A9/swing',
    (api: API) => api.strategies.swing(identifier, { clientId: 'swing-1' }),
    { clientId: 'swing-1' },
  ],
  [
    'strategies.listLive',
    'GET',
    '/open_api/strategies/live?limit=2',
    (api: API) => api.strategies.listLive({ limit: 2 }),
  ],
  [
    'strategies.getScaleData',
    'GET',
    '/open_api/strategies/code%20%2F%C3%A9/scale',
    (api: API) => api.strategies.getScaleData(identifier),
  ],
  [
    'strategies.listHistory',
    'GET',
    '/open_api/strategies/history?limit=2',
    (api: API) => api.strategies.listHistory({ limit: 2 }),
  ],
  [
    'strategies.scale',
    'POST',
    '/open_api/strategies/code%20%2F%C3%A9/scale',
    (api: API) => api.strategies.scale(identifier, scale),
    scale,
  ],
  [
    'strategies.listHistoryOrders',
    'GET',
    '/open_api/strategies/history/orders/code%20%2F%C3%A9?limit=2',
    (api: API) => api.strategies.listHistoryOrders(identifier, { limit: 2 }),
  ],
  [
    'signalBots.create',
    'POST',
    '/open_api/signal_bots/create',
    (api: API) => api.signalBots.create(signalBot),
    signalBot,
  ],
  [
    'signalBots.edit',
    'PATCH',
    '/open_api/signal_bots/code%20%2F%C3%A9/edit',
    (api: API) => api.signalBots.edit(identifier, signalBot),
    signalBot,
  ],
  [
    'signalBots.delete',
    'DELETE',
    '/open_api/signal_bots/code%20%2F%C3%A9/delete',
    (api: API) => api.signalBots.delete(identifier),
  ],
  [
    'signalBots.get',
    'GET',
    '/open_api/signal_bots/code%20%2F%C3%A9',
    (api: API) => api.signalBots.get(identifier),
  ],
  [
    'signalBots.list',
    'GET',
    '/open_api/signal_bots?limit=2',
    (api: API) => api.signalBots.list({ limit: 2 }),
  ],
  [
    'signalBots.start',
    'POST',
    '/open_api/signal_bots/code%20%2F%C3%A9/start',
    (api: API) => api.signalBots.start(identifier),
  ],
  [
    'signalBots.stop',
    'POST',
    '/open_api/signal_bots/code%20%2F%C3%A9/stop',
    (api: API) => api.signalBots.stop(identifier, signalStop),
    signalStop,
  ],
  [
    'signalBots.closeAllPositions',
    'POST',
    '/open_api/signal_bots/code%20%2F%C3%A9/close-all',
    (api: API) => api.signalBots.closeAllPositions(identifier),
  ],
  [
    'signalBots.listLivePositions',
    'GET',
    '/open_api/signal_bots/code%20%2F%C3%A9/positions?limit=2',
    (api: API) => api.signalBots.listLivePositions(identifier, { limit: 2 }),
  ],
  [
    'signalBots.listPositionHistory',
    'GET',
    '/open_api/signal_bots/code%20%2F%C3%A9/positions/history?limit=2',
    (api: API) => api.signalBots.listPositionHistory(identifier, { limit: 2 }),
  ],
  [
    'signalBots.listSignalLogs',
    'GET',
    '/open_api/signal_bots/code%20%2F%C3%A9/logs?limit=2',
    (api: API) => api.signalBots.listSignalLogs(identifier, { limit: 2 }),
  ],
  [
    'signalBots.getDailyStats',
    'GET',
    '/open_api/signal_bots/code%20%2F%C3%A9/stats?period=week',
    (api: API) => api.signalBots.getDailyStats(identifier, { period: 'week' }),
  ],
  [
    'signalBots.getAlertTemplates',
    'GET',
    '/open_api/signal_bots/code%20%2F%C3%A9/alerts',
    (api: API) => api.signalBots.getAlertTemplates(identifier),
  ],
  [
    'dcaBots.create',
    'POST',
    '/open_api/dca_bots/create',
    (api: API) => api.dcaBots.create(dcaBot),
    dcaBot,
  ],
  [
    'dcaBots.edit',
    'PATCH',
    '/open_api/dca_bots/code%20%2F%C3%A9/edit',
    (api: API) => api.dcaBots.edit(identifier, dcaBot),
    dcaBot,
  ],
  [
    'dcaBots.delete',
    'DELETE',
    '/open_api/dca_bots/code%20%2F%C3%A9/delete',
    (api: API) => api.dcaBots.delete(identifier),
  ],
  [
    'dcaBots.get',
    'GET',
    '/open_api/dca_bots/code%20%2F%C3%A9',
    (api: API) => api.dcaBots.get(identifier),
  ],
  [
    'dcaBots.list',
    'GET',
    '/open_api/dca_bots?limit=2',
    (api: API) => api.dcaBots.list({ limit: 2 }),
  ],
  [
    'dcaBots.switchPause',
    'POST',
    '/open_api/dca_bots/code%20%2F%C3%A9/switch-pause',
    (api: API) =>
      api.dcaBots.switchPause(identifier, { stopCondition: 'stop_only' }),
    { stopCondition: 'stop_only' },
  ],
  [
    'dcaBots.closeAllPositions',
    'POST',
    '/open_api/dca_bots/code%20%2F%C3%A9/close-all',
    (api: API) => api.dcaBots.closeAllPositions(identifier),
  ],
  [
    'dcaBots.listLivePositions',
    'GET',
    '/open_api/dca_bots/code%20%2F%C3%A9/positions?limit=2',
    (api: API) => api.dcaBots.listLivePositions(identifier, { limit: 2 }),
  ],
  [
    'dcaBots.listPositionHistory',
    'GET',
    '/open_api/dca_bots/code%20%2F%C3%A9/positions/history?limit=2',
    (api: API) => api.dcaBots.listPositionHistory(identifier, { limit: 2 }),
  ],
  [
    'gridBots.create',
    'POST',
    '/open_api/grid_bots/create',
    (api: API) => api.gridBots.create(gridBot),
    gridBot,
  ],
  [
    'gridBots.edit',
    'PATCH',
    '/open_api/grid_bots/code%20%2F%C3%A9/edit',
    (api: API) => api.gridBots.edit(identifier, gridBot),
    gridBot,
  ],
  [
    'gridBots.delete',
    'DELETE',
    '/open_api/grid_bots/code%20%2F%C3%A9/delete',
    (api: API) => api.gridBots.delete(identifier),
  ],
  [
    'gridBots.get',
    'GET',
    '/open_api/grid_bots/code%20%2F%C3%A9',
    (api: API) => api.gridBots.get(identifier),
  ],
  [
    'gridBots.list',
    'GET',
    '/open_api/grid_bots?limit=2',
    (api: API) => api.gridBots.list({ limit: 2 }),
  ],
  [
    'gridBots.stop',
    'POST',
    '/open_api/grid_bots/code%20%2F%C3%A9/stop',
    (api: API) => api.gridBots.stop(identifier, gridStop),
    gridStop,
  ],
  [
    'gridBots.restart',
    'POST',
    '/open_api/grid_bots/code%20%2F%C3%A9/restart',
    (api: API) => api.gridBots.restart(identifier),
  ],
  [
    'gridBots.closeAllPositions',
    'POST',
    '/open_api/grid_bots/code%20%2F%C3%A9/close-all',
    (api: API) => api.gridBots.closeAllPositions(identifier),
  ],
  [
    'gridBots.listLivePositions',
    'GET',
    '/open_api/grid_bots/code%20%2F%C3%A9/positions?limit=2',
    (api: API) => api.gridBots.listLivePositions(identifier, { limit: 2 }),
  ],
  [
    'gridBots.listPositionHistory',
    'GET',
    '/open_api/grid_bots/code%20%2F%C3%A9/positions/history?limit=2',
    (api: API) => api.gridBots.listPositionHistory(identifier, { limit: 2 }),
  ],
  [
    'gridBots.listSignalLogs',
    'GET',
    '/open_api/grid_bots/code%20%2F%C3%A9/logs?limit=2',
    (api: API) => api.gridBots.listSignalLogs(identifier, { limit: 2 }),
  ],
  [
    'gridBots.getAlertTemplates',
    'GET',
    '/open_api/grid_bots/code%20%2F%C3%A9/alerts',
    (api: API) => api.gridBots.getAlertTemplates(identifier),
  ],
];

const secret = 'fixture-secret';
const timestamp = 1_779_000_123_456;
const requests: {
  method: string;
  url: string;
  body: string;
  signature: string;
  key: string;
  time: string;
  window: string;
}[] = [];
let status = 200;
let stall = false;
let redirect = false;
let api: API;

const server = createServer(async (req, res) => {
  const buffers: Buffer[] = [];
  for await (const chunk of req) buffers.push(chunk);
  const header = (name: string) => String(req.headers[name] ?? '');
  requests.push({
    method: req.method!,
    url: req.url!,
    body: Buffer.concat(buffers).toString('utf8'),
    signature: header('x-signature'),
    key: header('x-api-key'),
    time: header('x-timestamp'),
    window: header('x-recv-window'),
  });
  if (stall) return;
  if (redirect) {
    res.writeHead(307, { Location: '/unexpected' }).end();
    return;
  }

  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(status >= 400 ? '{"message":"fixture error"}' : '{"ok":true}');
});

beforeAll(async () => {
  await new Promise<void>((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });
  const create = axios.create.bind(axios);
  jest.spyOn(axios, 'create').mockImplementation((config) =>
    create({
      ...config,
      baseURL: 'http://127.0.0.1:' + (server.address() as AddressInfo).port,
      proxy: false,
    }),
  );
});

beforeEach(() => {
  requests.length = 0;
  status = 200;
  stall = false;
  redirect = false;
  jest.spyOn(Date, 'now').mockReturnValue(timestamp);
  api = new API({ apiKey: 'fixture-key', apiSecret: secret });
});

afterEach(() => jest.spyOn(Date, 'now').mockRestore());

afterAll(async () => {
  jest.restoreAllMocks();
  await new Promise<void>((resolve, reject) =>
    server.close((error) => (error ? reject(error) : resolve())),
  );
});

function expectRequest(
  method: string,
  url: string,
  body: string,
  window = '10000',
) {
  const expectedSignature = createHmac('sha256', secret)
    .update(
      method + '\n' + url + '\n' + timestamp + '\n' + window + '\n' + body,
    )
    .digest('base64');
  expect(requests).toEqual([
    {
      method,
      url,
      body,
      signature: expectedSignature,
      key: 'fixture-key',
      time: String(timestamp),
      window,
    },
  ]);
}

test.each(operations)(
  '%s sends and signs %s %s',
  async (_name, method, url, call, body = undefined) => {
    await expect(call(api)).resolves.toEqual({ ok: true });
    expectRequest(method, url, body === undefined ? '' : JSON.stringify(body));
  },
);

test('signs the encoded query, including empty, false and zero values', async () => {
  const custom = new API({
    apiKey: 'fixture-key',
    apiSecret: secret,
    recvWindowMs: 2000,
  });
  await custom.customRequest('GET', '/open_api/custom', {
    query: {
      search: 'a b+é&',
      tags: ['a', 'b'],
      zero: 0,
      flag: false,
      empty: '',
      omitted: undefined,
    },
  });
  expectRequest(
    'GET',
    '/open_api/custom?search=a+b%2B%C3%A9%26&tags=a%2Cb&zero=0&flag=false&empty=',
    '',
    '2000',
  );
});

test('signs literal JSON values without treating them as empty bodies', async () => {
  await api.customRequest('POST', '/open_api/custom', { body: ' é ' });
  expectRequest('POST', '/open_api/custom', '" é "');
});

test.each([401, 405, 429])(
  'returns HTTP %s and its body without retrying a write',
  async (code) => {
    status = code;
    const call = api.strategies.create(trade);
    await expect(call).rejects.toBeInstanceOf(APIError);
    await expect(call).rejects.toMatchObject({
      status: code,
      body: { message: 'fixture error' },
    });
    expectRequest('POST', '/open_api/strategies/trade', JSON.stringify(trade));
  },
);

test('reports a timeout without retrying', async () => {
  stall = true;
  const client = new API({
    apiKey: 'fixture-key',
    apiSecret: secret,
    timeoutMs: 150,
  });
  await expect(client.market.listExchanges()).rejects.toMatchObject({
    name: 'APIError',
    code: 'ECONNABORTED',
  });
  expectRequest('GET', '/open_api/exchanges', '');
});

test('reports a redirect without sending another request', async () => {
  redirect = true;
  await expect(api.profiles.list()).rejects.toMatchObject({ status: 307 });
  expectRequest('GET', '/open_api/api_profiles', '');
});

test('validates request inputs before sending', async () => {
  expect(() => new API({ apiKey: '', apiSecret: secret })).toThrow(TypeError);
  expect(
    () =>
      new API({
        apiKey: 'fixture-key',
        apiSecret: secret,
        recvWindowMs: 60_001,
      }),
  ).toThrow(RangeError);
  await expect(api.customRequest('GET', '/other')).rejects.toThrow(TypeError);
  await expect(
    api.customRequest('GET', '/open_api/exchanges', { body: null }),
  ).rejects.toThrow(TypeError);
  expect(requests).toHaveLength(0);
});
