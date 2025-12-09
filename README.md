# SELVA - Blockchain Traceability for Copaíba Oil

A blockchain-based traceability web application for tracking copaíba oil from producer to consumer. Built with React, Vite, Tailwind CSS, and Web3.js.

## 🌿 Features

- **Wallet Connection**: Connect MetaMask to interact with the blockchain
- **User Registration**: Register users with unique blockchain identities
- **Product Management**: Add copaíba oil lots with volume, origin, and document hashes
- **Ownership Transfer**: Transfer product ownership along the supply chain
- **Public Verification**: Verify products via QR codes or direct lookup
- **Transaction Logs**: View complete history of all blockchain transactions

## 🛠 Prerequisites

- [Node.js](https://nodejs.org/) (v18 or higher)
- [Ganache](https://trufflesuite.com/ganache/) - Local Ethereum blockchain
- [MetaMask](https://metamask.io/) - Browser wallet extension
- [Remix IDE](https://remix.ethereum.org/) - For deploying the smart contract

## 🚀 Quick Start

### 1. Start Ganache

Start Ganache with the following settings:
- **RPC URL**: `http://127.0.0.1:7545`
- **Chain ID**: `1337`
- **Network ID**: `5777`

### 2. Deploy Smart Contract

1. Open [Remix IDE](https://remix.ethereum.org/)
2. Create a new file `SELVATraceability.sol` and paste your contract code
3. Compile with Solidity 0.8.x
4. In the "Deploy & Run" tab:
   - Environment: "Injected Provider - MetaMask" or "Web3 Provider" (http://127.0.0.1:7545)
   - Deploy the contract
5. Copy the deployed contract address

### 3. Configure the Application

```bash
# Clone and install dependencies
npm install

# Copy environment example and configure
cp .env.example .env
```

Edit `.env` and set your contract address:
```
VITE_SELVA_ADDRESS=0xYourDeployedContractAddress
VITE_RPC_URL=http://127.0.0.1:7545
VITE_CHAIN_ID=1337
```

### 4. Configure MetaMask

1. Open MetaMask
2. Add a new network:
   - **Network Name**: Ganache Local
   - **RPC URL**: http://127.0.0.1:7545
   - **Chain ID**: 1337
   - **Currency Symbol**: ETH
3. Import a Ganache account:
   - Click "Import Account"
   - Paste a private key from Ganache
   - The first account is typically the contract owner/admin

### 5. Run the Application

```bash
npm run dev
```

Open http://localhost:8080 in your browser.

## 📋 Testing Sequence

Follow this sequence to test all features (matches S4 documentation):

### Step 1: Register a User
1. Connect wallet
2. Go to **Register** page
3. Enter name and CPF
4. Submit and save the returned `userHash`

### Step 2: Promote to Producer (via Remix)
1. In Remix, call `makeProducer(userHash)` using the owner account
2. This grants producer privileges to the registered user

### Step 3: Add a Product
1. Switch to the producer's account in MetaMask
2. Go to **Products** → **Add Product**
3. Fill in:
   - Lot ID: `SELVA-2024-001`
   - Volume: `500ml`
   - Origin: `Amazon Rainforest, Pará`
   - Document Hash: Generate or enter manually

### Step 4: Transfer Product
1. Go to **Products** → **Transfer**
2. Enter the lot ID and new owner address
3. Confirm the transaction

### Step 5: Verify Product
1. Go to **Verify** page
2. Enter the lot ID or scan the QR code
3. View complete product details and custody chain

## 📁 Project Structure

```
src/
├── components/
│   ├── layout/          # Header, Layout components
│   ├── ui/              # Shadcn UI components
│   └── TransactionModal.tsx
├── config/
│   └── contract.ts      # Contract configuration
├── contexts/
│   └── Web3Context.tsx  # Web3 provider and wallet management
├── pages/
│   ├── Index.tsx        # Home page
│   ├── Register.tsx     # User registration
│   ├── SearchPage.tsx   # User/product search
│   ├── Products.tsx     # Product management
│   ├── Verify.tsx       # Public verification + QR
│   └── Logs.tsx         # Transaction history
└── types/
    └── selva.ts         # TypeScript types and ABI
```

## 🧪 Test Accounts (Ganache)

When Ganache starts, it provides 10 accounts with 100 ETH each. Use these for testing:

| Role | Account Index | Usage |
|------|--------------|-------|
| Admin/Owner | 0 | Deploy contract, makeProducer |
| Producer | 1 | Register, add products |
| Buyer 1 | 2 | Receive transfers |
| Buyer 2 | 3 | Secondary transfers |

## 🔧 Smart Contract Functions

| Function | Description | Access |
|----------|-------------|--------|
| `registerUser(name, cpf)` | Register a new user | Any |
| `makeProducer(userHash)` | Promote user to producer | Owner only |
| `addProduct(lotId, volume, origin, docHash)` | Create new product lot | Producers only |
| `transferProduct(lotId, newOwner)` | Transfer ownership | Current owner |
| `getProduct(lotId)` | Get product details | Any (view) |
| `getProductHistory(lotId)` | Get custody chain | Any (view) |
| `getUser(userHash)` | Get user details | Any (view) |
| `listAllLotIds()` | List all products | Any (view) |
| `listAllUsers()` | List all user hashes | Any (view) |

## 🎨 Design System

The app uses a nature-inspired color palette:

- **Primary (Forest Green)**: `hsl(150, 55%, 22%)` - Main brand color
- **Secondary (Ocean Blue)**: `hsl(205, 45%, 40%)` - Secondary actions
- **Accent (Warm Orange)**: `hsl(32, 95%, 44%)` - Highlights and CTAs

## 📄 License

This project is for academic and research purposes.

---

**SELVA Traceability** - Transparent supply chains for sustainable products 🌿
