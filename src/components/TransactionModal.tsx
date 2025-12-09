import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { Check, Copy, ExternalLink } from 'lucide-react';
import { useState } from 'react';
import { toast } from '@/hooks/use-toast';

interface TransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  txHash?: string;
  additionalData?: Record<string, string>;
  status: 'success' | 'pending' | 'error';
  errorMessage?: string;
}

export const TransactionModal = ({
  isOpen,
  onClose,
  title,
  txHash,
  additionalData,
  status,
  errorMessage,
}: TransactionModalProps) => {
  const [copied, setCopied] = useState<string | null>(null);

  const copyToClipboard = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(label);
      toast({ title: 'Copied!', description: `${label} copied to clipboard.` });
      setTimeout(() => setCopied(null), 2000);
    } catch (error) {
      toast({ title: 'Copy failed', variant: 'destructive' });
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {title}
            <StatusBadge status={status}>
              {status === 'success' ? 'Confirmed' : status === 'pending' ? 'Pending' : 'Failed'}
            </StatusBadge>
          </DialogTitle>
          <DialogDescription>
            {status === 'success' && 'Transaction completed successfully.'}
            {status === 'pending' && 'Transaction is being processed...'}
            {status === 'error' && (errorMessage || 'Transaction failed.')}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 pt-4">
          {txHash && (
            <div className="space-y-2">
              <label className="text-sm font-medium text-muted-foreground">
                Transaction Hash
              </label>
              <div className="flex items-center gap-2">
                <code className="flex-1 bg-muted px-3 py-2 rounded-lg text-xs break-all font-mono">
                  {txHash}
                </code>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => copyToClipboard(txHash, 'Transaction Hash')}
                >
                  {copied === 'Transaction Hash' ? (
                    <Check className="h-4 w-4 text-primary" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                </Button>
              </div>
            </div>
          )}

          {additionalData && Object.entries(additionalData).map(([key, value]) => (
            <div key={key} className="space-y-2">
              <label className="text-sm font-medium text-muted-foreground">
                {key}
              </label>
              <div className="flex items-center gap-2">
                <code className="flex-1 bg-muted px-3 py-2 rounded-lg text-xs break-all font-mono">
                  {value}
                </code>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => copyToClipboard(value, key)}
                >
                  {copied === key ? (
                    <Check className="h-4 w-4 text-primary" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                </Button>
              </div>
            </div>
          ))}

          <div className="flex justify-end pt-4">
            <Button onClick={onClose}>Close</Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
