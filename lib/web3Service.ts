/**
 * Safe Web3 & MetaMask Integration Service
 * Provides defensive checks and error trapping for MetaMask and other Web3 browser extensions
 * preventing unhandled rejection or extension-injection crashes inside iframe sandboxes.
 */

export interface Web3WalletState {
  isConnected: boolean;
  address: string | null;
  chainId: string | null;
  providerName: string | null;
  error: string | null;
}

export const getInjectedProvider = () => {
  if (typeof window === 'undefined') return null;
  const anyWindow = window as any;
  return anyWindow.ethereum || anyWindow.web3?.currentProvider || null;
};

export const isMetaMaskAvailable = (): boolean => {
  const provider = getInjectedProvider();
  return !!(provider && (provider.isMetaMask || provider.providers?.some((p: any) => p.isMetaMask)));
};

export const connectMetaMaskWallet = async (): Promise<{ success: boolean; address?: string; error?: string }> => {
  try {
    const provider = getInjectedProvider();
    if (!provider) {
      return {
        success: false,
        error: 'MetaMask extension was not detected in this browser window. You can continue using your sovereign JINCX Developer Wallet balance.'
      };
    }

    // Safely request accounts
    const accounts = await provider.request({ method: 'eth_requestAccounts' }).catch((err: any) => {
      console.warn('MetaMask request rejected or blocked by sandbox:', err);
      throw err;
    });

    if (accounts && accounts.length > 0) {
      return {
        success: true,
        address: accounts[0]
      };
    }

    return {
      success: false,
      error: 'No Ethereum accounts returned from provider.'
    };
  } catch (err: any) {
    const msg = err?.message || String(err);
    console.warn('Handled MetaMask connection failure:', msg);
    
    if (msg.includes('User rejected') || err?.code === 4001) {
      return { success: false, error: 'Connection request was cancelled by the user.' };
    }
    
    return {
      success: false,
      error: 'Unable to connect to MetaMask inside this secure sandbox frame. Transactions will process via your JINCX Developer Wallet.'
    };
  }
};
