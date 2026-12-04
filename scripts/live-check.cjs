const { API, APIError } = require('../dist');

async function main() {
  const apiKey = process.env.THREE_COMMAS_API_KEY;
  const apiSecret = process.env.THREE_COMMAS_API_SECRET;
  if (!apiKey?.trim() || !apiSecret?.trim()) {
    process.exitCode = 1;
    console.error(
      'Live check skipped. Set THREE_COMMAS_API_KEY and THREE_COMMAS_API_SECRET.',
    );
    return;
  }

  try {
    const api = new API({ apiKey, apiSecret });
    const result = await api.profiles.list({ limit: 1 });
    const { items, pagination } = result ?? {};
    if (
      !Array.isArray(items) ||
      pagination == null ||
      !['page', 'limit', 'total', 'pages'].every((key) =>
        Number.isInteger(pagination[key]),
      ) ||
      !items.every(
        (item) =>
          typeof item?.code === 'string' &&
          typeof item?.exchange?.code === 'string',
      )
    ) {
      process.exitCode = 1;
      console.error(
        'Live check failed. The response is not a paginated list of API profiles.',
      );
      return;
    }

    console.log(
      'Live check passed. Received a paginated API profile response.',
    );
  } catch (error) {
    process.exitCode = 1;
    const status = error instanceof APIError && error.status;
    console.error(
      status
        ? `Live check failed with HTTP ${status}.`
        : 'Live check failed before a valid API response.',
    );
  }
}

void main();
