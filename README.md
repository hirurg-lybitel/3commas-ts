# 3Commas TypeScript client

`3commas-ts` 2.0 provides typed access to the current 3Commas V2 REST API at `https://trade.3commas.io/open_api/`. Use an HMAC API key and secret from the V2 cabinet. [3Commas API documentation](https://trade.3commas.io/docs/rest-api)

## Installation

The library supports Node.js 22.18+, 24.11+, and 26+.

```sh
npm install 3commas-ts
```

## Usage

```ts
import { API } from '3commas-ts';

async function listProfiles() {
  const apiKey = process.env.THREE_COMMAS_API_KEY;
  const apiSecret = process.env.THREE_COMMAS_API_SECRET;
  if (!apiKey || !apiSecret) {
    throw new Error('Set THREE_COMMAS_API_KEY and THREE_COMMAS_API_SECRET');
  }

  const api = new API({ apiKey, apiSecret });
  return api.profiles.list({ limit: 10, exchanges: ['BINANCE', 'BYBIT'] });
}
```

`timeoutMs` defaults to 30000 and `recvWindowMs` defaults to 10000. List filters that accept multiple values take either a comma-separated string or an array. The client encodes the filter and signs the encoded path and serialized JSON body. When a request fails, `APIError` exposes the HTTP status, response body, and Axios error code when available. The client makes one HTTP request per call.

| Section      | Methods                                                                                                                                                                             |
| ------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `market`     | `listExchanges`, `listExchangeFamilies`, `listMarkets`                                                                                                                              |
| `profiles`   | `list`, `create`, `edit`, `delete`                                                                                                                                                  |
| `strategies` | `create`, `get`, `edit`, `cancel`, `closeAtMarket`, `enterAtMarket`, `swing`, `listLive`, `listHistory`, `getScaleData`, `scale`, `listHistoryOrders`                               |
| `signalBots` | `list`, `get`, `create`, `edit`, `delete`, `start`, `stop`, `closeAllPositions`, `listLivePositions`, `listPositionHistory`, `listSignalLogs`, `getDailyStats`, `getAlertTemplates` |
| `dcaBots`    | `list`, `get`, `create`, `edit`, `delete`, `switchPause`, `closeAllPositions`, `listLivePositions`, `listPositionHistory`                                                           |
| `gridBots`   | `list`, `get`, `create`, `edit`, `delete`, `stop`, `restart`, `closeAllPositions`, `listLivePositions`, `listPositionHistory`, `listSignalLogs`, `getAlertTemplates`                |

`customRequest<T>(method, path, { query?, body? })` accepts a relative path starting with `/open_api/`. Put query parameters in `query` and pass JSON values directly in `body`.

## Migrating from 1.x

The legacy platform shut down on September 11, 2026. Create a key on V2 and pass `apiKey` and `apiSecret` to `new API()`. Configure paper trading on the V2 profile. Use the identifiers, request types, and response types from the V2 endpoints when adapting code. [3Commas migration announcement](https://help.3commas.io/en/articles/16245835-3commas-v2-everything-you-need-to-know)

| 1.x                                                                                                                                                   | 2.0                                                                                                                     |
| ----------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `addExchangeAccount`, `editExchangeAccount`, `renameExchangeAccount`, `removeExchangeAccount`                                                         | `profiles.create`, `profiles.edit` (including name), `profiles.delete`                                                  |
| `getExchange`, `getAccountInfo`, `getPieChartData`, `getAccountTableData`                                                                             | `profiles.list` for current profiles and balances. Aggregate and chart data have no direct counterpart.                 |
| `getMarketList`, `getMarketPairs`, `getCurrencyRate`                                                                                                  | `market.listExchanges` and `market.listMarkets` for supported markets and quoted prices.                                |
| `smartTrade`, `getSmartTrade`, `updateSmartTrade`, `cancelSmartTrade`, `closeSmartTrade`                                                              | `strategies.create`, `get`, `edit`, `cancel`, `closeAtMarket` for V2 strategies.                                        |
| `getSmartTradeHistory`                                                                                                                                | `strategies.listLive` and `strategies.listHistory`. These endpoints cover V2 Open API strategies.                       |
| `averageSmartTrade`, `reduceFund`                                                                                                                     | `strategies.scale` with `scale_in` and `scale_out`. Read available amounts with `strategies.getScaleData`.              |
| `forceStartSmartTrade`                                                                                                                                | `strategies.enterAtMarket` for eligible pending limit entries.                                                          |
| `getSubTrade`                                                                                                                                         | `strategies.listHistoryOrders` for historical orders using the profile strategy ID.                                     |
| `getBots`, `getBot`                                                                                                                                   | `dcaBots.list` and `dcaBots.get` for DCA Bots. Separate namespaces provide equivalent lookups for Signal and Grid Bots. |
| `getDeals`                                                                                                                                            | `dcaBots.listLivePositions` and `dcaBots.listPositionHistory` scoped to a bot code.                                     |
| `changeUserMode`                                                                                                                                      | Use a demo profile when submitting a strategy or configuring a bot.                                                     |
| `customRequest`                                                                                                                                       | Pass the complete `/open_api/` path and a request options object.                                                       |
| `ping`, `time`, `transfer`, `getTransferHistory`, `getTransferData`                                                                                   | No documented direct counterpart.                                                                                       |
| `getCurrencyRateWithLeverageData`, `getLeverageData`, `getActiveTradeEntities`, `sellAllToUSD`, `sellAllToBTC`, `getBalanceChartData`, `loadBalances` | No documented direct counterpart.                                                                                       |
| `forceProcessSmartTrade`, `setNoteSmartTrade`, `closeSubTrade`, `cancelSubTrade`, `getBotsStats`, `getDeal`, `getDealSafetyOrders`                    | No documented direct counterpart.                                                                                       |
| `subscribeSmartTrade`, `subscribeDeal`, `unsubscribe`                                                                                                 | Use the V2 strategy and bot list endpoints for updates. V2 Open API documentation describes REST.                       |
| `validateOrderType`                                                                                                                                   | Use the exported V2 response types. They describe the response at compile time.                                         |

## Development

```sh
corepack yarn install --immutable
corepack yarn typecheck
corepack yarn build
corepack yarn test
```

The tests send local HTTP requests with test credentials. To run one signed GET against V2, set `THREE_COMMAS_API_KEY` and `THREE_COMMAS_API_SECRET` in the local `.env` file or your shell environment. Use a key with `api_profile:read` and run `corepack yarn test:live`. The check prints its outcome without printing keys or profiles.
