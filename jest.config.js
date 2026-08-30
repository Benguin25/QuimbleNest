/** Runs the pure sim tests under plain Node — no React Native, no jest-expo. */
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  roots: ['<rootDir>/src/sim'],
  testMatch: ['**/__tests__/**/*.test.ts'],
  transform: {
    '^.+\\.ts$': ['ts-jest', { tsconfig: { jsx: 'react-jsx' } }],
  },
};
