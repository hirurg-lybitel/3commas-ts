module.exports = {
  testMatch: ['<rootDir>/src/**/*.test.ts'],
  transform: { '\\.[jt]sx?$': require.resolve('babel-jest') },
};
