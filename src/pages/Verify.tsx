/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import { Layout } from '@/components/layout/Layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { useWeb3 } from '@/contexts/Web3Context';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { toast } from '@/hooks/use-toast';
import { 
  QrCode, 
  Search, 
  Loader2, 
  CheckCircle2, 
  Package,
  User,
  MapPin,
  FileText,
  Clock,
  ArrowRight,
  Copy,
  Check,
  ExternalLink
} from 'lucide-react';

interface ProductData {
  volume: string;
  origin: string;
  docHash: string;
  producer: string;
  currentOwner: string;
  createdAt: number;
}

interface HistoryEntry {
  actor: string;
  action: string;
  timestamp: number;
}

export default function Verify() {
  const { wallet, contract, isContractReady, connectWallet } = useWeb3();
  const [searchParams] = useSearchParams();
  const [lotId, setLotId] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [product, setProduct] = useState<ProductData | null>(null);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [copied, setCopied] = useState(false);

  // Check URL params for lot ID
  useEffect(() => {
    const lot = searchParams.get('lot');
    if (lot) {
      setLotId(lot);
      if (isContractReady && wallet.isConnected) {
        verifyProduct(lot);
      }
    }
  }, [searchParams, isContractReady, wallet.isConnected]);

  const verifyProduct = async (id?: string) => {
    const searchId = id || lotId;
    if (!searchId.trim()) {
      toast({ title: 'Enter a lot ID', variant: 'destructive' });
      return;
    }

    setIsLoading(true);
    setProduct(null);
    setHistory([]);

    try {
      const productResult = await contract.methods.getProduct(searchId).call();
      setProduct({
        volume: productResult.volume,
        origin: productResult.origin,
        docHash: productResult.docHash,
        producer: productResult.producer,
        currentOwner: productResult.currentOwner,
        createdAt: Number(productResult.createdAt),
      });

      const historyResult = await contract.methods.getProductHistory(searchId).call();
      setHistory(historyResult.map((entry: any) => ({
        actor: entry.actor,
        action: entry.action,
        timestamp: Number(entry.timestamp),
      })));

      toast({ title: 'Product verified!' });
    } catch (error: any) {
      console.error('Verification error:', error);
      toast({
        title: 'Product Not Found',
        description: 'No product found with this lot ID.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const formatDate = (timestamp: number) => {
    if (!timestamp) return 'N/A';
    return new Date(timestamp * 1000).toLocaleString();
  };

  const getVerifyUrl = () => {
    return `${window.location.origin}/verify?lot=${encodeURIComponent(lotId)}`;
  };

  const copyUrl = async () => {
    try {
      await navigator.clipboard.writeText(getVerifyUrl());
      setCopied(true);
      toast({ title: 'URL copied!' });
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      toast({ title: 'Copy failed', variant: 'destructive' });
    }
  };

  return (
    <Layout>
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary/10 mb-4">
              <QrCode className="h-8 w-8 text-primary" />
            </div>
            <h1 className="text-3xl font-display font-bold mb-2">Public Verification</h1>
            <p className="text-muted-foreground">
              Verify product authenticity and view complete custody chain
            </p>
          </div>

          <div className="grid lg:grid-cols-2 gap-8">
            {/* Search & QR Generation */}
            <div className="space-y-6">
              <Card className="border-border/50 shadow-lg">
                <CardHeader>
                  <CardTitle>Verify Product</CardTitle>
                  <CardDescription>Enter a lot ID to verify product authenticity</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="lotId">Lot ID</Label>
                    <div className="flex gap-2">
                      <Input
                        id="lotId"
                        placeholder="e.g., SELVA-2024-001"
                        value={lotId}
                        onChange={(e) => setLotId(e.target.value)}
                        disabled={isLoading}
                      />
                      <Button
                        onClick={() => verifyProduct()}
                        disabled={isLoading || !isContractReady || !wallet.isConnected}
                      >
                        {isLoading ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Search className="h-4 w-4" />
                        )}
                      </Button>
                    </div>
                  </div>

                  {!wallet.isConnected && (
                    <Button variant="outline" className="w-full" onClick={connectWallet}>
                      Connect Wallet to Verify
                    </Button>
                  )}
                </CardContent>
              </Card>

              {/* QR Code Generation */}
              {lotId && (
                <Card className="border-border/50 shadow-lg">
                  <CardHeader>
                    <CardTitle className="text-lg">QR Code</CardTitle>
                    <CardDescription>Scan to verify this product</CardDescription>
                  </CardHeader>
                  <CardContent className="flex flex-col items-center gap-4">
                    <div className="p-4 bg-white rounded-xl shadow-inner">
                      <QRCodeSVG
                        value={getVerifyUrl()}
                        size={180}
                        level="H"
                        includeMargin
                        fgColor="#1a4d2e"
                      />
                    </div>
                    <div className="flex gap-2 w-full">
                      <Input
                        value={getVerifyUrl()}
                        readOnly
                        className="text-xs font-mono"
                      />
                      <Button variant="outline" size="icon" onClick={copyUrl}>
                        {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>

            {/* Verification Results */}
            <div className="space-y-6">
              {product ? (
                <>
                  <Card className="border-primary/20 shadow-lg animate-fade-in">
                    <CardHeader className="pb-4">
                      <div className="flex items-center justify-between">
                        <CardTitle className="flex items-center gap-2">
                          <CheckCircle2 className="h-5 w-5 text-primary" />
                          Verified Product
                        </CardTitle>
                        <StatusBadge status="success">Authentic</StatusBadge>
                      </div>
                      <CardDescription>Lot ID: {lotId}</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="grid gap-4">
                        <div className="flex items-start gap-3">
                          <Package className="h-5 w-5 text-muted-foreground mt-0.5" />
                          <div>
                            <p className="text-sm text-muted-foreground">Volume</p>
                            <p className="font-medium">{product.volume}</p>
                          </div>
                        </div>
                        
                        <div className="flex items-start gap-3">
                          <MapPin className="h-5 w-5 text-muted-foreground mt-0.5" />
                          <div>
                            <p className="text-sm text-muted-foreground">Origin</p>
                            <p className="font-medium">{product.origin}</p>
                          </div>
                        </div>
                        
                        <div className="flex items-start gap-3">
                          <User className="h-5 w-5 text-muted-foreground mt-0.5" />
                          <div>
                            <p className="text-sm text-muted-foreground">Producer</p>
                            <p className="font-mono text-sm">{product.producer}</p>
                          </div>
                        </div>
                        
                        <div className="flex items-start gap-3">
                          <User className="h-5 w-5 text-muted-foreground mt-0.5" />
                          <div>
                            <p className="text-sm text-muted-foreground">Current Owner</p>
                            <p className="font-mono text-sm">{product.currentOwner}</p>
                          </div>
                        </div>
                        
                        <div className="flex items-start gap-3">
                          <FileText className="h-5 w-5 text-muted-foreground mt-0.5" />
                          <div>
                            <p className="text-sm text-muted-foreground">Document Hash</p>
                            <p className="font-mono text-xs break-all">{product.docHash}</p>
                          </div>
                        </div>
                        
                        <div className="flex items-start gap-3">
                          <Clock className="h-5 w-5 text-muted-foreground mt-0.5" />
                          <div>
                            <p className="text-sm text-muted-foreground">Created</p>
                            <p className="font-medium">{formatDate(product.createdAt)}</p>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  {/* History */}
                  {history.length > 0 && (
                    <Card className="border-border/50 shadow-lg animate-fade-in">
                      <CardHeader>
                        <CardTitle className="text-lg">Custody Chain</CardTitle>
                        <CardDescription>Complete history of ownership and actions</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-3">
                          {history.map((entry, i) => (
                            <div key={i} className="relative pl-6">
                              {i < history.length - 1 && (
                                <div className="absolute left-[9px] top-6 bottom-0 w-0.5 bg-border" />
                              )}
                              <div className="absolute left-0 top-1.5 w-[18px] h-[18px] rounded-full bg-primary/10 border-2 border-primary flex items-center justify-center">
                                <div className="w-2 h-2 rounded-full bg-primary" />
                              </div>
                              <div className="p-3 rounded-lg bg-muted/50">
                                <div className="flex items-center justify-between mb-1">
                                  <StatusBadge status="info">{entry.action}</StatusBadge>
                                  <span className="text-xs text-muted-foreground">
                                    {formatDate(entry.timestamp)}
                                  </span>
                                </div>
                                <p className="text-xs font-mono text-muted-foreground truncate">
                                  {entry.actor}
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  )}
                </>
              ) : (
                <Card className="border-dashed border-2 border-border shadow-none">
                  <CardContent className="py-16 text-center text-muted-foreground">
                    <QrCode className="h-12 w-12 mx-auto mb-4 opacity-30" />
                    <p>Enter a lot ID to verify a product</p>
                    <p className="text-sm mt-2">Results will appear here</p>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
