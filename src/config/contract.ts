// SELVA Contract Configuration
// Update CONTRACT_ADDRESS after deploying to Ganache

export const CONTRACT_ADDRESS = import.meta.env.VITE_SELVA_ADDRESS || '';

export const GANACHE_CONFIG = {
  rpcUrl: import.meta.env.VITE_RPC_URL || 'http://127.0.0.1:7545',
  chainId: parseInt(import.meta.env.VITE_CHAIN_ID || '1337'),
  chainName: 'Ganache Local',
};

export const isContractConfigured = (): boolean => {
  return CONTRACT_ADDRESS.length === 42 && CONTRACT_ADDRESS.startsWith('0x');
};
