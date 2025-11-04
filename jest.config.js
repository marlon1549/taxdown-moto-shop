module.exports = {
  preset: 'ts-jest', 
  testEnvironment: 'node', 
  testMatch: ['<rootDir>/tests/**/*.test.ts'], 
  setupFilesAfterEnv: ["<rootDir>/tests/setup.ts"], 
  testPathIgnorePatterns: ['/node_modules/', '/dist/'],
};