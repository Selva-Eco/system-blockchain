/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import Web3 from 'web3';
import { WalletState, SELVA_ABI, TransactionLog } from '@/types/selva';
import { CONTRACT_ADDRESS, GANACHE_CONFIG, isContractConfigured } from '@/config/contract';
import { toast } from '@/hooks/use-toast';

interface Web3ContextType {
  web3: Web3 | null;
  contract: any;
  wallet: WalletState;
  connectWallet: () => Promise<void>;
  disconnectWallet: () => void;
  isLoading: boolean;
  isContractReady: boolean;
  txLogs: TransactionLog[];
  addTxLog: (log: TransactionLog) => void;
}

const Web3Context = createContext<Web3ContextType | null>(null);

export const useWeb3 = () => {
  const context = useContext(Web3Context);
  if (!context) {
    throw new Error('useWeb3 must be used within Web3Provider');
  }
  return context;
};

export const Web3Provider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [web3, setWeb3] = useState<Web3 | null>(null);
  const [contract, setContract] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [txLogs, setTxLogs] = useState<TransactionLog[]>(() => {
    const saved = sessionStorage.getItem('selva_tx_logs');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [wallet, setWallet] = useState<WalletState>(() => {
    const saved = sessionStorage.getItem('selva_wallet');
    if (saved) {
      return JSON.parse(saved);
    }
    return {
      isConnected: false,
      account: null,
      balance: '0',
      chainId: null,
    };
  });

  const addTxLog = useCallback((log: TransactionLog) => {
    setTxLogs(prev => {
      const updated = [log, ...prev].slice(0, 50); // Keep last 50
      sessionStorage.setItem('selva_tx_logs', JSON.stringify(updated));
      return updated;
    });
  }, []);

  const updateBalance = useCallback(async (web3Instance: Web3, account: string) => {
    try {
      const balanceWei = await web3Instance.eth.getBalance(account);
      const balanceEth = web3Instance.utils.fromWei(balanceWei, 'ether');
      setWallet(prev => ({ ...prev, balance: parseFloat(balanceEth).toFixed(4) }));
    } catch (error) {
      console.error('Error fetching balance:', error);
    }
  }, []);

  const connectWallet = useCallback(async () => {
    if (typeof window.ethereum === 'undefined') {
      toast({
        title: 'MetaMask Required',
        description: 'Please install MetaMask to connect your wallet.',
        variant: 'destructive',
      });
      return;
    }

    setIsLoading(true);
    try {
      const web3Instance = new Web3(window.ethereum);
      
      // Request account access
      const accounts = await window.ethereum.request({ 
        method: 'eth_requestAccounts' 
      });
      
      const chainId = await web3Instance.eth.getChainId();
      const account = accounts[0];
      
      // Get balance
      const balanceWei = await web3Instance.eth.getBalance(account);
      const balanceEth = web3Instance.utils.fromWei(balanceWei, 'ether');

      const walletState: WalletState = {
        isConnected: true,
        account,
        balance: parseFloat(balanceEth).toFixed(4),
        chainId: Number(chainId),
      };

      setWeb3(web3Instance);
      setWallet(walletState);
      sessionStorage.setItem('selva_wallet', JSON.stringify(walletState));

      // Initialize contract if configured
      if (isContractConfigured()) {
        const contractInstance = new web3Instance.eth.Contract(
          SELVA_ABI as any,
          CONTRACT_ADDRESS
        );
        setContract(contractInstance);
      }

      toast({
        title: 'Wallet Connected',
        description: `Connected to ${account.slice(0, 6)}...${account.slice(-4)}`,
      });
    } catch (error: any) {
      console.error('Wallet connection error:', error);
      toast({
        title: 'Connection Failed',
        description: error.message || 'Failed to connect wallet',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  }, []);

  const disconnectWallet = useCallback(() => {
    setWeb3(null);
    setContract(null);
    setWallet({
      isConnected: false,
      account: null,
      balance: '0',
      chainId: null,
    });
    sessionStorage.removeItem('selva_wallet');
    toast({
      title: 'Wallet Disconnected',
      description: 'Your wallet has been disconnected.',
    });
  }, []);

  // Auto-reconnect on page load
  useEffect(() => {
    const autoConnect = async () => {
      if (wallet.isConnected && typeof window.ethereum !== 'undefined') {
        try {
          const web3Instance = new Web3(window.ethereum);
          const accounts = await web3Instance.eth.getAccounts();
          
          if (accounts.length > 0 && accounts[0].toLowerCase() === wallet.account?.toLowerCase()) {
            setWeb3(web3Instance);
            updateBalance(web3Instance, accounts[0]);
            
            if (isContractConfigured()) {
              const contractInstance = new web3Instance.eth.Contract(
                SELVA_ABI as any,
                CONTRACT_ADDRESS
              );
              setContract(contractInstance);
            }
          } else {
            disconnectWallet();
          }
        } catch (error) {
          console.error('Auto-connect error:', error);
          disconnectWallet();
        }
      }
    };

    autoConnect();
  }, []);

  // Listen for account/chain changes
  useEffect(() => {
    if (typeof window.ethereum !== 'undefined') {
      const handleAccountsChanged = (accounts: string[]) => {
        if (accounts.length === 0) {
          disconnectWallet();
        } else if (wallet.isConnected) {
          setWallet(prev => ({ ...prev, account: accounts[0] }));
          if (web3) updateBalance(web3, accounts[0]);
        }
      };

      const handleChainChanged = () => {
        window.location.reload();
      };

      window.ethereum.on('accountsChanged', handleAccountsChanged);
      window.ethereum.on('chainChanged', handleChainChanged);

      return () => {
        window.ethereum.removeListener('accountsChanged', handleAccountsChanged);
        window.ethereum.removeListener('chainChanged', handleChainChanged);
      };
    }
  }, [wallet.isConnected, web3, updateBalance, disconnectWallet]);

  const isContractReady = isContractConfigured() && contract !== null;

  return (
    <Web3Context.Provider
      value={{
        web3,
        contract,
        wallet,
        connectWallet,
        disconnectWallet,
        isLoading,
        isContractReady,
        txLogs,
        addTxLog,
      }}
    >
      {children}
    </Web3Context.Provider>
  );
};

// TypeScript declaration for window.ethereum
declare global {
  interface Window {
    ethereum?: any;
  }
}
