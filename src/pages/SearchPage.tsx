/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useEffect } from 'react';
import { Layout } from '@/components/layout/Layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useWeb3 } from '@/contexts/Web3Context';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { toast } from '@/hooks/use-toast';
import { 
  Search, 
  Loader2, 
  User, 
  Package, 
  AlertCircle, 
  Wallet,
  Users,
  List
} from 'lucide-react';

interface UserData {
  name: string;
  cpf: string;
  walletAddress: string;
  isProducer: boolean;
  registeredAt: number;
}

interface ProductData {
  volume: string;
  origin: string;
  docHash: string;
  producer: string;
  currentOwner: string;
  createdAt: number;
}

export default function SearchPage() {
  const { wallet, contract, isContractReady, connectWallet, isLoading: walletLoading } = useWeb3();
  const [isOwner, setIsOwner] = useState(false);
  const [userHash, setUserHash] = useState('');
  const [lotId, setLotId] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [userData, setUserData] = useState<UserData | null>(null);
  const [productData, setProductData] = useState<ProductData | null>(null);
  const [allUsers, setAllUsers] = useState<string[]>([]);
  const [allLots, setAllLots] = useState<string[]>([]);

  const checkOwner = async () => {
    if (!contract || !wallet.account) return;

    try {
      const owner = await contract.methods.owner().call();
      setIsOwner(owner.toLowerCase() === wallet.account.toLowerCase());
    } catch (err) {
      console.log("Owner check failed:", err);
    }
  };

  const searchUser = async () => {
    if (!userHash.trim()) {
      toast({ title: 'Enter a user hash', variant: 'destructive' });
      return;
    }

    setIsLoading(true);
    setUserData(null);
    
    try {
      const result = await contract.methods.getUser(userHash).call();
      setUserData({
        name: result.name,
        cpf: result.cpf,
        walletAddress: result.account,
        isProducer: result.isProducer,
        registeredAt: Number(result.createdAt),
      });
      console.log("result: ", result)
    } catch (error: any) {
      console.error('Search error:', error);
      toast({
        title: 'User Not Found',
        description: 'No user found with this hash.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const searchProduct = async () => {
    if (!lotId.trim()) {
      toast({ title: 'Enter a lot ID', variant: 'destructive' });
      return;
    }

    setIsLoading(true);
    setProductData(null);
    
    try {
      const result = await contract.methods.getProduct(lotId).call();
      setProductData({
        volume: result.volume,
        origin: result.origin,
        docHash: result.docHash,
        producer: result.producer,
        currentOwner: result.currentOwner,
        createdAt: Number(result.createdAt),
      });
    } catch (error: any) {
      console.error('Search error:', error);
      toast({
        title: 'Product Not Found',
        description: 'No product found with this lot ID.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const listAllUsers = async () => {
    setIsLoading(true);
    try {
      const result = await contract.methods.listAllUsers().call();
      setAllUsers(result);
      if (result.length === 0) {
        toast({ title: 'No users registered yet' });
      }
    } catch (error) {
      console.error('Error listing users:', error);
      toast({ title: 'Failed to list users', variant: 'destructive' });
    } finally {
      setIsLoading(false);
    }
  };

  const listAllLots = async () => {
    setIsLoading(true);
    try {
      const result = await contract.methods.listAllLotIds().call();
      setAllLots(result);
      if (result.length === 0) {
        toast({ title: 'No products registered yet' });
      }
    } catch (error) {
      console.error('Error listing lots:', error);
      toast({ title: 'Failed to list products', variant: 'destructive' });
    } finally {
      setIsLoading(false);
    }
  };

  const makeProducer = async (targetAddress: string) => {
    if (!wallet.account) {
      toast({ title: "Wallet not connected", variant: "destructive" });
      return;
    }

    try {
      setIsLoading(true);

      console.log("wallet > ", wallet)
      console.log("owner > ", "0xb6a6f2C3c863AC381d995cf85e90829969778A1a")

      await contract.methods.makeProducer(targetAddress).send({
        from: wallet.account,
      });

      toast({
        title: "User promoted!",
        description: `${targetAddress} is now a producer.`,
      });

      // Refresh user info if it’s selected
      if (userHash.trim()) searchUser();

    } catch (error: any) {
      console.error("makeProducer error:", error);

      toast({
        title: "Transaction Failed",
        description: "You must be the contract owner to do this.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const formatDate = (timestamp: number) => {
    if (!timestamp) return 'N/A';
    return new Date(timestamp * 1000).toLocaleString();
  };

  const NotConnected = () => (
    <div className="text-center py-12">
      <AlertCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
      <p className="text-muted-foreground mb-4">Connect your wallet to search</p>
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

  useEffect(() => {
    checkOwner();
  }, [wallet.account, contract]);

  return (
    <Layout>
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-secondary/10 mb-4">
              <Search className="h-8 w-8 text-secondary" />
            </div>
            <h1 className="text-3xl font-display font-bold mb-2">Search & Query</h1>
            <p className="text-muted-foreground">
              Look up users and products on the SELVA blockchain
            </p>
          </div>

          <Tabs defaultValue="users" className="space-y-6">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="users">
                <User className="mr-2 h-4 w-4" />
                Users
              </TabsTrigger>
              <TabsTrigger value="products">
                <Package className="mr-2 h-4 w-4" />
                Products
              </TabsTrigger>
            </TabsList>

            <TabsContent value="users">
              <Card className="border-border/50 shadow-lg">
                <CardHeader>
                  <CardTitle>Search Users</CardTitle>
                  <CardDescription>Find registered users by their blockchain hash</CardDescription>
                </CardHeader>
                <CardContent>
                  {!wallet.isConnected ? (
                    <NotConnected />
                  ) : !isContractReady ? (
                    <NotConfigured />
                  ) : (
                    <div className="space-y-6">
                      <div className="flex gap-3">
                        <div className="flex-1">
                          <Input
                            placeholder="Enter user hash (0x...)"
                            value={userHash}
                            onChange={(e) => setUserHash(e.target.value)}
                            disabled={isLoading}
                          />
                        </div>
                        <Button onClick={searchUser} disabled={isLoading}>
                          {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
                        </Button>
                      </div>

                      <Button variant="outline" onClick={listAllUsers} disabled={isLoading} className="w-full">
                        <Users className="mr-2 h-4 w-4" />
                        List All Users
                      </Button>

                      {userData && (
                        <div className="p-4 rounded-lg bg-muted/50 space-y-3 animate-fade-in">
                          <div className="flex items-center justify-between">
                            <h4 className="font-semibold">{userData.name}</h4>
                            <StatusBadge status={userData.isProducer ? 'success' : 'info'}>
                              {userData.isProducer ? 'Producer' : 'User'}
                            </StatusBadge>
                          </div>
                          <div className="grid gap-2 text-sm">
                            <div className="flex justify-between">
                              <span className="text-muted-foreground">CPF:</span>
                              <span className="font-mono">{userData.cpf}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-muted-foreground">Wallet:</span>
                              <span className="font-mono text-xs">{userData.walletAddress}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-muted-foreground">Registered:</span>
                              <span>{formatDate(userData.registeredAt)}</span>
                            </div>
                          </div>
                          {isOwner && !userData.isProducer && (
                            <Button
                              onClick={() => makeProducer(userData.walletAddress)}
                              className="w-full"
                              disabled={isLoading}
                            >
                              <User className="mr-2 h-4 w-4" /> Make Producer
                            </Button>
                          )}

                          {isOwner && userData.isProducer && (
                            <p className="text-xs text-secondary text-center font-semibold">
                              ✓ This user is already a producer
                            </p>
                          )}
                        </div>
                      )}

                      {allUsers.length > 0 && (
                        <div className="space-y-2 animate-fade-in">
                          <h4 className="font-medium flex items-center gap-2">
                            <List className="h-4 w-4" />
                            All User Hashes ({allUsers.length})
                          </h4>
                          <div className="max-h-48 overflow-y-auto space-y-1 p-3 bg-muted/50 rounded-lg">
                            {allUsers.map((hash, i) => (
                              <button
                                key={i}
                                onClick={() => setUserHash(hash)}
                                className="block w-full text-left font-mono text-xs p-2 rounded hover:bg-muted transition-colors truncate"
                              >
                                {hash}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="products">
              <Card className="border-border/50 shadow-lg">
                <CardHeader>
                  <CardTitle>Search Products</CardTitle>
                  <CardDescription>Find products by their lot ID</CardDescription>
                </CardHeader>
                <CardContent>
                  {!wallet.isConnected ? (
                    <NotConnected />
                  ) : !isContractReady ? (
                    <NotConfigured />
                  ) : (
                    <div className="space-y-6">
                      <div className="flex gap-3">
                        <div className="flex-1">
                          <Input
                            placeholder="Enter lot ID"
                            value={lotId}
                            onChange={(e) => setLotId(e.target.value)}
                            disabled={isLoading}
                          />
                        </div>
                        <Button onClick={searchProduct} disabled={isLoading}>
                          {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
                        </Button>
                      </div>

                      <Button variant="outline" onClick={listAllLots} disabled={isLoading} className="w-full">
                        <Package className="mr-2 h-4 w-4" />
                        List All Products
                      </Button>

                      {productData && (
                        <div className="p-4 rounded-lg bg-muted/50 space-y-3 animate-fade-in">
                          <div className="flex items-center justify-between">
                            <h4 className="font-semibold">Lot: {lotId}</h4>
                            <StatusBadge status="success">Verified</StatusBadge>
                          </div>
                          <div className="grid gap-2 text-sm">
                            <div className="flex justify-between">
                              <span className="text-muted-foreground">Volume:</span>
                              <span>{productData.volume}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-muted-foreground">Origin:</span>
                              <span>{productData.origin}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-muted-foreground">Producer:</span>
                              <span className="font-mono text-xs">{productData.producer}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-muted-foreground">Current Owner:</span>
                              <span className="font-mono text-xs">{productData.currentOwner}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-muted-foreground">Doc Hash:</span>
                              <span className="font-mono text-xs truncate max-w-[200px]">{productData.docHash}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-muted-foreground">Created:</span>
                              <span>{formatDate(productData.createdAt)}</span>
                            </div>
                          </div>
                        </div>
                      )}

                      {allLots.length > 0 && (
                        <div className="space-y-2 animate-fade-in">
                          <h4 className="font-medium flex items-center gap-2">
                            <List className="h-4 w-4" />
                            All Lot IDs ({allLots.length})
                          </h4>
                          <div className="max-h-48 overflow-y-auto space-y-1 p-3 bg-muted/50 rounded-lg">
                            {allLots.map((lot, i) => (
                              <button
                                key={i}
                                onClick={() => setLotId(lot)}
                                className="block w-full text-left font-mono text-sm p-2 rounded hover:bg-muted transition-colors"
                              >
                                {lot}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </Layout>
  );
}
