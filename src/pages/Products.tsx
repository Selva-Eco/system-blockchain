/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useEffect } from 'react';
import { Layout } from '@/components/layout/Layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { useWeb3 } from '@/contexts/Web3Context';
import { TransactionModal } from '@/components/TransactionModal';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { toast } from '@/hooks/use-toast';
import { 
  Package, 
  Plus, 
  Send, 
  History, 
  Loader2, 
  AlertCircle, 
  Wallet,
  FileDigit,
  RefreshCw
} from 'lucide-react';

interface HistoryEntry {
  actor: string;
  action: string;
  timestamp: number;
}

export default function Products() {
  const { wallet, contract, isContractReady, addTxLog, connectWallet, isLoading: walletLoading } = useWeb3();
  
  // Add product form
  const [lotId, setLotId] = useState('');
  const [volume, setVolume] = useState('');
  const [origin, setOrigin] = useState('');
  const [docHash, setDocHash] = useState('');
  
  // Transfer form
  const [transferLotId, setTransferLotId] = useState('');
  const [newOwner, setNewOwner] = useState('');
  
  // State
  const [isLoading, setIsLoading] = useState(false);
  const [allLots, setAllLots] = useState<string[]>([]);
  const [historyModal, setHistoryModal] = useState(false);
  const [selectedLot, setSelectedLot] = useState('');
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  
  // Transaction modal
  const [modalOpen, setModalOpen] = useState(false);
  const [txResult, setTxResult] = useState<{
    status: 'success' | 'pending' | 'error';
    txHash?: string;
    error?: string;
    title: string;
  }>({ status: 'pending', title: '' });

  const loadLots = async () => {
    if (!isContractReady || !wallet.isConnected) return;
    try {
      const lots = await contract.methods.listAllLotIds().call();
      setAllLots(lots);
    } catch (error) {
      console.error('Error loading lots:', error);
    }
  };

  useEffect(() => {
    loadLots();
  }, [isContractReady, wallet.isConnected]);

  const generateDocHash = async (file?: File) => {
    if (file) {
      const buffer = await file.arrayBuffer();
      const hashBuffer = await crypto.subtle.digest('SHA-256', buffer);
      const hashArray = Array.from(new Uint8Array(hashBuffer));
      const hashHex = '0x' + hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
      setDocHash(hashHex);
      toast({ title: 'Document hash generated!' });
    } else {
      // Generate random hash for demo
      const randomBytes = crypto.getRandomValues(new Uint8Array(32));
      const hashHex = '0x' + Array.from(randomBytes).map(b => b.toString(16).padStart(2, '0')).join('');
      setDocHash(hashHex);
      toast({ title: 'Random hash generated for demo' });
    }
  };

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!lotId.trim() || !volume.trim() || !origin.trim() || !docHash.trim()) {
      toast({ title: 'All fields required', variant: 'destructive' });
      return;
    }

    setIsLoading(true);
    setTxResult({ status: 'pending', title: 'Add Product' });
    setModalOpen(true);

    try {
      const receipt = await contract.methods
        .addProduct(lotId.trim(), volume.trim(), origin.trim(), docHash)
        .send({ from: wallet.account });

      setTxResult({
        status: 'success',
        txHash: receipt.transactionHash,
        title: 'Add Product',
      });

      addTxLog({
        txHash: receipt.transactionHash,
        type: 'addProduct',
        timestamp: Date.now(),
        from: wallet.account!,
        details: `Added lot: ${lotId}`,
      });

      setLotId('');
      setVolume('');
      setOrigin('');
      setDocHash('');
      loadLots();

      toast({ title: 'Product added successfully!' });
    } catch (error: any) {
      console.error('Add product error:', error);
      
      let errorMessage = 'Transaction failed';
      if (error.message?.includes('Not a producer')) {
        errorMessage = 'Only registered producers can add products.';
      } else if (error.message?.includes('already exists')) {
        errorMessage = 'A product with this lot ID already exists.';
      } else if (error.message?.includes('User denied')) {
        errorMessage = 'Transaction rejected in MetaMask.';
      }

      setTxResult({
        status: 'error',
        error: errorMessage,
        title: 'Add Product',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleTransfer = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!transferLotId.trim() || !newOwner.trim()) {
      toast({ title: 'All fields required', variant: 'destructive' });
      return;
    }

    if (!newOwner.startsWith('0x') || newOwner.length !== 42) {
      toast({ title: 'Invalid wallet address', variant: 'destructive' });
      return;
    }

    setIsLoading(true);
    setTxResult({ status: 'pending', title: 'Transfer Product' });
    setModalOpen(true);

    try {
      const receipt = await contract.methods
        .transferProduct(transferLotId.trim(), newOwner)
        .send({ from: wallet.account });

      setTxResult({
        status: 'success',
        txHash: receipt.transactionHash,
        title: 'Transfer Product',
      });

      addTxLog({
        txHash: receipt.transactionHash,
        type: 'transfer',
        timestamp: Date.now(),
        from: wallet.account!,
        details: `Transferred lot ${transferLotId} to ${newOwner.slice(0, 8)}...`,
      });

      setTransferLotId('');
      setNewOwner('');

      toast({ title: 'Product transferred successfully!' });
    } catch (error: any) {
      console.error('Transfer error:', error);
      
      let errorMessage = 'Transaction failed';
      if (error.message?.includes('Not the owner')) {
        errorMessage = 'Only the current owner can transfer this product.';
      } else if (error.message?.includes('not exist')) {
        errorMessage = 'Product not found.';
      }

      setTxResult({
        status: 'error',
        error: errorMessage,
        title: 'Transfer Product',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const viewHistory = async (lot: string) => {
    setSelectedLot(lot);
    setHistoryModal(true);
    
    try {
      const result = await contract.methods.getProductHistory(lot).call();
      setHistory(result.map((entry: any) => ({
        actor: entry.actor,
        action: entry.action,
        timestamp: Number(entry.timestamp),
      })));
    } catch (error) {
      console.error('Error fetching history:', error);
      toast({ title: 'Failed to load history', variant: 'destructive' });
    }
  };

  const formatDate = (timestamp: number) => {
    if (!timestamp) return 'N/A';
    return new Date(timestamp * 1000).toLocaleString();
  };

  const NotConnected = () => (
    <div className="text-center py-12">
      <AlertCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
      <p className="text-muted-foreground mb-4">Connect your wallet to manage products</p>
      <Button onClick={connectWallet} disabled={walletLoading}>
        <Wallet className="mr-2 h-4 w-4" />
        Connect Wallet
      </Button>
    </div>
  );

  const NotConfigured = () => (
    <div className="text-center py-12">
      <AlertCircle className="h-12 w-12 text-accent mx-auto mb-4" />
      <p className="text-muted-foreground mb-2">Contract not configured</p>
      <p className="text-sm text-muted-foreground">
        Set <code className="bg-muted px-1 rounded">VITE_SELVA_ADDRESS</code> in .env
      </p>
    </div>
  );

  return (
    <Layout>
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-accent/10 mb-4">
              <Package className="h-8 w-8 text-accent" />
            </div>
            <h1 className="text-3xl font-display font-bold mb-2">Product Management</h1>
            <p className="text-muted-foreground">
              Add and manage copaíba oil product lots
            </p>
          </div>

          <Tabs defaultValue="add" className="space-y-6">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="add">
                <Plus className="mr-2 h-4 w-4" />
                Add Product
              </TabsTrigger>
              <TabsTrigger value="transfer">
                <Send className="mr-2 h-4 w-4" />
                Transfer
              </TabsTrigger>
              <TabsTrigger value="list">
                <History className="mr-2 h-4 w-4" />
                All Products
              </TabsTrigger>
            </TabsList>

            <TabsContent value="add">
              <Card className="border-border/50 shadow-lg">
                <CardHeader>
                  <CardTitle>Add New Product</CardTitle>
                  <CardDescription>Register a new copaíba oil lot (producers only)</CardDescription>
                </CardHeader>
                <CardContent>
                  {!wallet.isConnected ? (
                    <NotConnected />
                  ) : !isContractReady ? (
                    <NotConfigured />
                  ) : (
                    <form onSubmit={handleAddProduct} className="space-y-6">
                      <div className="grid md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="lotId">Lot ID</Label>
                          <Input
                            id="lotId"
                            placeholder="e.g., SELVA-2024-001"
                            value={lotId}
                            onChange={(e) => setLotId(e.target.value)}
                            disabled={isLoading}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="volume">Volume</Label>
                          <Input
                            id="volume"
                            placeholder="e.g., 500ml"
                            value={volume}
                            onChange={(e) => setVolume(e.target.value)}
                            disabled={isLoading}
                          />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="origin">Origin</Label>
                        <Input
                          id="origin"
                          placeholder="e.g., Amazon Rainforest, Pará, Brazil"
                          value={origin}
                          onChange={(e) => setOrigin(e.target.value)}
                          disabled={isLoading}
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="docHash">Document Hash</Label>
                        <div className="flex gap-2">
                          <Input
                            id="docHash"
                            placeholder="0x..."
                            value={docHash}
                            onChange={(e) => setDocHash(e.target.value)}
                            disabled={isLoading}
                            className="font-mono text-sm"
                          />
                          <Button
                            type="button"
                            variant="outline"
                            onClick={() => generateDocHash()}
                            disabled={isLoading}
                          >
                            <FileDigit className="h-4 w-4" />
                          </Button>
                        </div>
                        <p className="text-xs text-muted-foreground">
                          Generate a SHA-256 hash or click to create a demo hash
                        </p>
                      </div>

                      <Button
                        type="submit"
                        className="w-full bg-gradient-to-r from-accent to-selva-orange-light text-accent-foreground"
                        disabled={isLoading}
                      >
                        {isLoading ? (
                          <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Adding...</>
                        ) : (
                          <><Plus className="mr-2 h-4 w-4" />Add Product</>
                        )}
                      </Button>
                    </form>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="transfer">
              <Card className="border-border/50 shadow-lg">
                <CardHeader>
                  <CardTitle>Transfer Product</CardTitle>
                  <CardDescription>Transfer ownership to another wallet address</CardDescription>
                </CardHeader>
                <CardContent>
                  {!wallet.isConnected ? (
                    <NotConnected />
                  ) : !isContractReady ? (
                    <NotConfigured />
                  ) : (
                    <form onSubmit={handleTransfer} className="space-y-6">
                      <div className="space-y-2">
                        <Label htmlFor="transferLotId">Lot ID</Label>
                        <Input
                          id="transferLotId"
                          placeholder="Enter lot ID to transfer"
                          value={transferLotId}
                          onChange={(e) => setTransferLotId(e.target.value)}
                          disabled={isLoading}
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="newOwner">New Owner Address</Label>
                        <Input
                          id="newOwner"
                          placeholder="0x..."
                          value={newOwner}
                          onChange={(e) => setNewOwner(e.target.value)}
                          disabled={isLoading}
                          className="font-mono"
                        />
                      </div>

                      <Button
                        type="submit"
                        className="w-full"
                        disabled={isLoading}
                      >
                        {isLoading ? (
                          <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Transferring...</>
                        ) : (
                          <><Send className="mr-2 h-4 w-4" />Transfer Ownership</>
                        )}
                      </Button>
                    </form>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="list">
              <Card className="border-border/50 shadow-lg">
                <CardHeader className="flex flex-row items-center justify-between">
                  <div>
                    <CardTitle>All Products</CardTitle>
                    <CardDescription>View all registered product lots</CardDescription>
                  </div>
                  <Button variant="outline" size="sm" onClick={loadLots} disabled={!isContractReady}>
                    <RefreshCw className="h-4 w-4" />
                  </Button>
                </CardHeader>
                <CardContent>
                  {!wallet.isConnected ? (
                    <NotConnected />
                  ) : !isContractReady ? (
                    <NotConfigured />
                  ) : allLots.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      No products registered yet
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {allLots.map((lot, i) => (
                        <div
                          key={i}
                          className="flex items-center justify-between p-4 rounded-lg bg-muted/50 hover:bg-muted transition-colors"
                        >
                          <div className="flex items-center gap-3">
                            <Package className="h-5 w-5 text-accent" />
                            <span className="font-medium">{lot}</span>
                          </div>
                          <Button variant="ghost" size="sm" onClick={() => viewHistory(lot)}>
                            <History className="h-4 w-4 mr-1" />
                            History
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>

      {/* History Modal */}
      <Dialog open={historyModal} onOpenChange={setHistoryModal}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Product History: {selectedLot}</DialogTitle>
            <DialogDescription>Complete custody chain for this product</DialogDescription>
          </DialogHeader>
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {history.length === 0 ? (
              <p className="text-center text-muted-foreground py-4">No history found</p>
            ) : (
              history.map((entry, i) => (
                <div key={i} className="p-3 rounded-lg bg-muted/50 space-y-1">
                  <div className="flex items-center justify-between">
                    <StatusBadge status="info">{entry.action}</StatusBadge>
                    <span className="text-xs text-muted-foreground">{formatDate(entry.timestamp)}</span>
                  </div>
                  <p className="text-xs font-mono text-muted-foreground truncate">
                    Actor: {entry.actor}
                  </p>
                </div>
              ))
            )}
          </div>
        </DialogContent>
      </Dialog>

      <TransactionModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={txResult.title}
        txHash={txResult.txHash}
        status={txResult.status}
        errorMessage={txResult.error}
      />
    </Layout>
  );
}
