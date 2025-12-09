import { Link } from 'react-router-dom';
import { Layout } from '@/components/layout/Layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useWeb3 } from '@/contexts/Web3Context';
import { isContractConfigured } from '@/config/contract';
import { 
  Leaf, 
  UserPlus, 
  Search, 
  Package, 
  QrCode, 
  FileText,
  ArrowRight,
  Shield,
  Globe,
  CheckCircle2,
  AlertTriangle
} from 'lucide-react';

const features = [
  {
    icon: UserPlus,
    title: 'User Registration',
    description: 'Register users with name and CPF, generating unique blockchain identities.',
    link: '/register',
    color: 'primary',
  },
  {
    icon: Search,
    title: 'Search & Query',
    description: 'Look up users and products by their blockchain hashes or lot IDs.',
    link: '/search',
    color: 'secondary',
  },
  {
    icon: Package,
    title: 'Product Management',
    description: 'Add copaíba oil lots and transfer ownership along the supply chain.',
    link: '/products',
    color: 'accent',
  },
  {
    icon: QrCode,
    title: 'Public Verification',
    description: 'Generate and scan QR codes for instant product traceability.',
    link: '/verify',
    color: 'primary',
  },
];

const benefits = [
  {
    icon: Shield,
    title: 'Immutable Records',
    description: 'All transactions are permanently recorded on the blockchain.',
  },
  {
    icon: Globe,
    title: 'Transparent Chain',
    description: 'Complete visibility of the custody chain from producer to consumer.',
  },
  {
    icon: CheckCircle2,
    title: 'Verified Origins',
    description: 'Authenticate the origin and journey of copaíba oil products.',
  },
];

export default function Index() {
  const { wallet, connectWallet, isLoading } = useWeb3();
  const contractReady = isContractConfigured();

  return (
    <Layout>
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        {/* Background decoration */}
        <div className="absolute inset-0 -z-10">
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary/5 rounded-full blur-3xl" />
          <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-secondary/5 rounded-full blur-3xl" />
        </div>

        <div className="container mx-auto px-4 py-16 md:py-24">
          <div className="max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6 animate-fade-in">
              <Leaf className="h-4 w-4" />
              <span>Blockchain Traceability System</span>
            </div>
            
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-display font-bold mb-6 animate-slide-up">
              <span className="text-gradient-forest">SELVA</span>
              <br />
              <span className="text-foreground">Copaíba Oil Tracking</span>
            </h1>
            
            <p className="text-lg md:text-xl text-muted-foreground mb-8 max-w-2xl mx-auto animate-fade-in">
              A blockchain-based traceability prototype for copaíba oil. 
              Register producers, track lots, and verify the complete custody chain 
              with immutable records.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-fade-in">
              {!wallet.isConnected ? (
                <Button
                  size="lg"
                  onClick={connectWallet}
                  disabled={isLoading}
                  className="w-full sm:w-auto bg-gradient-to-r from-primary to-selva-forest-light hover:opacity-90 text-primary-foreground"
                >
                  {isLoading ? 'Connecting...' : 'Connect MetaMask'}
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              ) : (
                <Button
                  size="lg"
                  asChild
                  className="w-full sm:w-auto bg-gradient-to-r from-primary to-selva-forest-light hover:opacity-90"
                >
                  <Link to="/register">
                    Get Started
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              )}
              
              <Button variant="outline" size="lg" asChild className="w-full sm:w-auto">
                <Link to="/verify">
                  <QrCode className="mr-2 h-4 w-4" />
                  Verify Product
                </Link>
              </Button>
            </div>

            {/* Contract Status */}
            {!contractReady && (
              <div className="mt-8 p-4 rounded-lg bg-accent/10 border border-accent/20 max-w-md mx-auto">
                <div className="flex items-start gap-3">
                  <AlertTriangle className="h-5 w-5 text-accent flex-shrink-0 mt-0.5" />
                  <div className="text-left text-sm">
                    <p className="font-medium text-accent">Contract Not Configured</p>
                    <p className="text-muted-foreground mt-1">
                      Set <code className="bg-muted px-1 rounded">VITE_SELVA_ADDRESS</code> in your .env file 
                      to connect to the deployed contract.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-16 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-2xl md:text-3xl font-display font-bold mb-4">
              Core Features
            </h2>
            <p className="text-muted-foreground max-w-xl mx-auto">
              Everything you need to track copaíba oil from harvest to consumer
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => (
              <Card 
                key={feature.title}
                className="group hover:shadow-lg transition-all duration-300 border-border/50 hover:border-primary/30"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <CardHeader>
                  <div className={`
                    w-12 h-12 rounded-xl flex items-center justify-center mb-4
                    ${feature.color === 'primary' ? 'bg-primary/10 text-primary' : ''}
                    ${feature.color === 'secondary' ? 'bg-secondary/10 text-secondary' : ''}
                    ${feature.color === 'accent' ? 'bg-accent/10 text-accent' : ''}
                    group-hover:scale-110 transition-transform duration-300
                  `}>
                    <feature.icon className="h-6 w-6" />
                  </div>
                  <CardTitle className="text-lg">{feature.title}</CardTitle>
                  <CardDescription>{feature.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <Link 
                    to={feature.link}
                    className="inline-flex items-center text-sm font-medium text-primary hover:underline"
                  >
                    Explore
                    <ArrowRight className="ml-1 h-3 w-3" />
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-3 gap-8">
            {benefits.map((benefit, index) => (
              <div 
                key={benefit.title}
                className="flex items-start gap-4"
              >
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <benefit.icon className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold mb-1">{benefit.title}</h3>
                  <p className="text-sm text-muted-foreground">{benefit.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* About Section */}
      <section className="py-16 bg-gradient-to-br from-primary/5 to-secondary/5">
        <div className="container mx-auto px-4">
          <Card className="max-w-3xl mx-auto border-primary/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-primary" />
                About This Project
              </CardTitle>
            </CardHeader>
            <CardContent className="prose prose-sm text-muted-foreground">
              <p>
                This prototype demonstrates a blockchain-based traceability system for copaíba oil. 
                The system registers producers, tracks product lots, and transfers ownership, 
                creating an immutable and auditable record of the custody cycle.
              </p>
              <p className="mt-4">
                <strong className="text-foreground">MVP Features:</strong>
              </p>
              <ul className="list-disc list-inside space-y-1 mt-2">
                <li>User registration with unique blockchain identities</li>
                <li>Producer verification and promotion (admin only)</li>
                <li>Product lot creation with document hash verification</li>
                <li>Ownership transfer along the supply chain</li>
                <li>Complete history tracking with timestamps</li>
                <li>QR code generation for public verification</li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </section>
    </Layout>
  );
}
