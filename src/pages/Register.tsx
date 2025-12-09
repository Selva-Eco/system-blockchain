/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState } from 'react';
import { Layout } from '@/components/layout/Layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { useWeb3 } from '@/contexts/Web3Context';
import { TransactionModal } from '@/components/TransactionModal';
import { toast } from '@/hooks/use-toast';
import { UserPlus, Loader2, AlertCircle, Wallet } from 'lucide-react';
import { z } from 'zod';

const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(100, 'Name too long'),
  cpf: z.string().trim().min(11, 'CPF must be 11 digits').max(14, 'CPF too long'),
});

export default function Register() {
  const { wallet, contract, isContractReady, addTxLog, connectWallet, isLoading: walletLoading } = useWeb3();
  const [name, setName] = useState('');
  const [cpf, setCpf] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [txResult, setTxResult] = useState<{
    status: 'success' | 'pending' | 'error';
    txHash?: string;
    userHash?: string;
    error?: string;
  }>({ status: 'pending' });

  const formatCPF = (value: string) => {
    const digits = value.replace(/\D/g, '').slice(0, 11);
    if (digits.length <= 3) return digits;
    if (digits.length <= 6) return `${digits.slice(0, 3)}.${digits.slice(3)}`;
    if (digits.length <= 9) return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6)}`;
    return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6, 9)}-${digits.slice(9)}`;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate
    const result = registerSchema.safeParse({ name, cpf });
    if (!result.success) {
      toast({
        title: 'Validation Error',
        description: result.error.errors[0].message,
        variant: 'destructive',
      });
      return;
    }

    if (!wallet.isConnected) {
      toast({
        title: 'Wallet Required',
        description: 'Please connect your wallet first.',
        variant: 'destructive',
      });
      return;
    }

    if (!isContractReady) {
      toast({
        title: 'Contract Not Ready',
        description: 'Please configure the contract address.',
        variant: 'destructive',
      });
      return;
    }

    setIsLoading(true);
    setTxResult({ status: 'pending' });
    setModalOpen(true);

    try {
      const cleanCpf = cpf.replace(/\D/g, '');
      
      const receipt = await contract.methods
        .registerUser(name.trim(), cleanCpf)
        .send({ from: wallet.account });

      const userHash = receipt.events?.UserRegistered?.returnValues?.userHash || '';

      setTxResult({
        status: 'success',
        txHash: receipt.transactionHash,
        userHash: userHash,
      });

      addTxLog({
        txHash: receipt.transactionHash,
        type: 'register',
        timestamp: Date.now(),
        from: wallet.account!,
        details: `Registered user: ${name}`,
      });

      setName('');
      setCpf('');

      toast({
        title: 'Registration Successful!',
        description: 'User has been registered on the blockchain.',
      });
    } catch (error: any) {
      console.error('Registration error:', error);
      
      let errorMessage = 'Transaction failed';
      if (error.message?.includes('User already registered')) {
        errorMessage = 'This user is already registered on the blockchain.';
      } else if (error.message?.includes('User denied')) {
        errorMessage = 'Transaction was rejected in MetaMask.';
      } else if (error.message) {
        errorMessage = error.message.slice(0, 100);
      }

      setTxResult({
        status: 'error',
        error: errorMessage,
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Layout>
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-lg mx-auto">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary/10 mb-4">
              <UserPlus className="h-8 w-8 text-primary" />
            </div>
            <h1 className="text-3xl font-display font-bold mb-2">User Registration</h1>
            <p className="text-muted-foreground">
              Register a new user on the SELVA blockchain
            </p>
          </div>

          <Card className="border-border/50 shadow-lg">
            <CardHeader>
              <CardTitle>Register User</CardTitle>
              <CardDescription>
                Enter user details to create a blockchain identity
              </CardDescription>
            </CardHeader>
            <CardContent>
              {!wallet.isConnected ? (
                <div className="text-center py-8">
                  <AlertCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground mb-4">
                    Connect your wallet to register users
                  </p>
                  <Button onClick={connectWallet} disabled={walletLoading}>
                    <Wallet className="mr-2 h-4 w-4" />
                    Connect Wallet
                  </Button>
                </div>
              ) : !isContractReady ? (
                <div className="text-center py-8">
                  <AlertCircle className="h-12 w-12 text-accent mx-auto mb-4" />
                  <p className="text-muted-foreground mb-2">Contract not configured</p>
                  <p className="text-sm text-muted-foreground">
                    Set <code className="bg-muted px-1 rounded">VITE_SELVA_ADDRESS</code> in your .env file
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="name">Full Name</Label>
                    <Input
                      id="name"
                      placeholder="Enter full name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      disabled={isLoading}
                      maxLength={100}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="cpf">CPF</Label>
                    <Input
                      id="cpf"
                      placeholder="000.000.000-00"
                      value={cpf}
                      onChange={(e) => setCpf(formatCPF(e.target.value))}
                      disabled={isLoading}
                      maxLength={14}
                    />
                    <p className="text-xs text-muted-foreground">
                      Brazilian individual taxpayer registry number
                    </p>
                  </div>

                  <Button
                    type="submit"
                    className="w-full bg-gradient-to-r from-primary to-selva-forest-light"
                    disabled={isLoading || !name || !cpf}
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Registering...
                      </>
                    ) : (
                      <>
                        <UserPlus className="mr-2 h-4 w-4" />
                        Register User
                      </>
                    )}
                  </Button>
                </form>
              )}
            </CardContent>
          </Card>

          <p className="text-center text-sm text-muted-foreground mt-6">
            Connected wallet: {wallet.account ? (
              <code className="bg-muted px-2 py-1 rounded">
                {wallet.account.slice(0, 6)}...{wallet.account.slice(-4)}
              </code>
            ) : 'Not connected'}
          </p>
        </div>
      </div>

      <TransactionModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="User Registration"
        txHash={txResult.txHash}
        additionalData={txResult.userHash ? { 'User Hash': txResult.userHash } : undefined}
        status={txResult.status}
        errorMessage={txResult.error}
      />
    </Layout>
  );
}
