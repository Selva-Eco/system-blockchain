import { Layout } from '@/components/layout/Layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useWeb3 } from '@/contexts/Web3Context';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { toast } from '@/hooks/use-toast';
import { 
  FileText, 
  Copy, 
  Check, 
  Trash2,
  UserPlus,
  Package,
  Send,
  Shield,
  ExternalLink
} from 'lucide-react';
import { useState } from 'react';

const typeIcons = {
  register: UserPlus,
  addProduct: Package,
  transfer: Send,
  makeProducer: Shield,
};

const typeColors = {
  register: 'text-secondary',
  addProduct: 'text-accent',
  transfer: 'text-primary',
  makeProducer: 'text-selva-leaf',
};

export default function Logs() {
  const { txLogs } = useWeb3();
  const [copied, setCopied] = useState<string | null>(null);

  const copyHash = async (hash: string) => {
    try {
      await navigator.clipboard.writeText(hash);
      setCopied(hash);
      toast({ title: 'Hash copied!' });
      setTimeout(() => setCopied(null), 2000);
    } catch (error) {
      toast({ title: 'Copy failed', variant: 'destructive' });
    }
  };

  const clearLogs = () => {
    sessionStorage.removeItem('selva_tx_logs');
    window.location.reload();
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleString();
  };

  return (
    <Layout>
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-muted mb-4">
              <FileText className="h-8 w-8 text-foreground" />
            </div>
            <h1 className="text-3xl font-display font-bold mb-2">Transaction Logs</h1>
            <p className="text-muted-foreground">
              View your recent blockchain transactions
            </p>
          </div>

          <Card className="border-border/50 shadow-lg">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Recent Transactions</CardTitle>
                <CardDescription>
                  {txLogs.length} transaction{txLogs.length !== 1 ? 's' : ''} recorded
                </CardDescription>
              </div>
              {txLogs.length > 0 && (
                <Button variant="outline" size="sm" onClick={clearLogs}>
                  <Trash2 className="h-4 w-4 mr-1" />
                  Clear
                </Button>
              )}
            </CardHeader>
            <CardContent>
              {txLogs.length === 0 ? (
                <div className="text-center py-16 text-muted-foreground">
                  <FileText className="h-12 w-12 mx-auto mb-4 opacity-30" />
                  <p>No transactions yet</p>
                  <p className="text-sm mt-2">
                    Your transaction history will appear here
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {txLogs.map((log, i) => {
                    const Icon = typeIcons[log.type] || FileText;
                    const colorClass = typeColors[log.type] || 'text-foreground';
                    
                    return (
                      <div
                        key={log.txHash + i}
                        className="p-4 rounded-lg bg-muted/50 hover:bg-muted transition-colors animate-fade-in"
                      >
                        <div className="flex items-start gap-4">
                          <div className={`p-2 rounded-lg bg-background ${colorClass}`}>
                            <Icon className="h-5 w-5" />
                          </div>
                          
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              <StatusBadge status="success">
                                {log.type.replace(/([A-Z])/g, ' $1').trim()}
                              </StatusBadge>
                              <span className="text-xs text-muted-foreground">
                                {formatDate(log.timestamp)}
                              </span>
                            </div>
                            
                            <p className="text-sm mb-2">{log.details}</p>
                            
                            <div className="flex items-center gap-2">
                              <code className="text-xs font-mono text-muted-foreground truncate max-w-[300px]">
                                {log.txHash}
                              </code>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-6 w-6"
                                onClick={() => copyHash(log.txHash)}
                              >
                                {copied === log.txHash ? (
                                  <Check className="h-3 w-3 text-primary" />
                                ) : (
                                  <Copy className="h-3 w-3" />
                                )}
                              </Button>
                            </div>
                            
                            <p className="text-xs text-muted-foreground mt-1">
                              From: {log.from.slice(0, 10)}...{log.from.slice(-8)}
                            </p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Info Card */}
          <Card className="mt-6 border-border/50">
            <CardContent className="py-4">
              <div className="flex items-start gap-3 text-sm text-muted-foreground">
                <ExternalLink className="h-4 w-4 mt-0.5 flex-shrink-0" />
                <p>
                  Transaction hashes can be used to verify transactions on Ganache or any 
                  blockchain explorer. Copy a hash and paste it into your explorer to see 
                  the full transaction details.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
}
