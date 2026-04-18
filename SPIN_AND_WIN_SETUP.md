# Spin & Win - Setup Guide

A decentralized spin-to-win game on Celo Alfajores testnet using cUSD.

## 🎰 Game Rules

- Spin fee: 0.1 cUSD
- 50% chance → lose (0x)
- 25% chance → win 2x (0.2 cUSD)
- 15% chance → win 3x (0.3 cUSD)
- 10% chance → win 5x (0.5 cUSD)

## 📋 Prerequisites

1. Node.js and pnpm installed
2. MetaMask wallet
3. Celo Alfajores testnet configured in MetaMask
4. Test cUSD tokens (get from faucet)

## 🔧 Setup Steps

### 1. Install Dependencies

```bash
# Install contract dependencies
pnpm install

# Install frontend dependencies
cd frontend
pnpm install
cd ..
```

### 2. Configure Environment

Create a `.env` file in the root:

```env
CELO_PRIVATE_KEY=your_private_key_here
```

### 3. Get Test Tokens

1. Add Celo Alfajores to MetaMask:
   - Network Name: Celo Alfajores
   - RPC URL: https://alfajores-forno.celo-testnet.org
   - Chain ID: 44787
   - Currency: CELO
   - Block Explorer: https://alfajores.celoscan.io

2. Get test CELO and cUSD:
   - Visit: https://faucet.celo.org
   - Enter your wallet address
   - Request tokens

### 4. Deploy Contract

```bash
npx hardhat run scripts/deploy-spin.ts --network alfajores
```

This will:
- Deploy the SpinAndWin contract
- Save deployment info to `deployment.json`

### 5. Fund the Contract

The contract needs cUSD to pay out winners:

```bash
npx hardhat run scripts/fund-contract.ts --network alfajores
```

### 6. Update Frontend Config

Copy the deployment info to frontend:

```bash
cp deployment.json frontend/public/deployment.json
```

### 7. Run Frontend

```bash
cd frontend
pnpm dev
```

Visit http://localhost:3000

## 🎮 How to Play

1. Click "Connect Wallet"
2. Approve MetaMask connection
3. Ensure you're on Alfajores testnet
4. Click "SPIN" button
5. Approve cUSD spending (first time only)
6. Wait for transaction confirmation
7. See your result!

## 🔍 Contract Functions

### User Functions
- `spin()` - Pay fee and spin (requires cUSD approval)
- `getContractBalance()` - View contract's cUSD balance

### Owner Functions
- `ownerWithdraw(amount)` - Withdraw funds
- `updateSpinFee(newFee)` - Change spin fee

## 📝 Contract Addresses

### Alfajores Testnet
- cUSD Token: `0x874069Fa1Eb16D44d622F2e0Ca25eeA172369bC1`
- SpinAndWin: Check `deployment.json` after deployment

## 🛠️ Development

### Compile Contracts
```bash
npx hardhat compile
```

### Run Tests
```bash
npx hardhat test
```

### Verify Contract (Optional)
```bash
npx hardhat verify --network alfajores <CONTRACT_ADDRESS> <CUSD_ADDRESS> <SPIN_FEE>
```

## 🐛 Troubleshooting

### "Contract not deployed yet"
- Make sure you ran the deployment script
- Check that `deployment.json` exists
- Copy it to `frontend/public/`

### "Please switch to Celo Alfajores testnet"
- Open MetaMask
- Switch to Alfajores network
- Refresh the page

### "Insufficient funds"
- Get more test tokens from faucet
- Make sure you have both CELO (for gas) and cUSD (for spinning)

### Transaction fails
- Check contract has enough cUSD balance
- Ensure you approved cUSD spending
- Verify you have enough CELO for gas

## 📊 Monitoring

View your transactions on Alfajores explorer:
https://alfajores.celoscan.io

## 🚀 Production Deployment

To deploy on Celo mainnet:

1. Update `.env` with mainnet private key
2. Get real CELO and cUSD
3. Update cUSD address to mainnet: `0x765DE816845861e75A25fCA122bb6898B8B1282a`
4. Deploy:
```bash
npx hardhat run scripts/deploy-spin.ts --network celo
```

## ⚠️ Security Notes

- This uses pseudo-random number generation (not production-ready)
- For production, use Chainlink VRF or similar oracle
- Always audit smart contracts before mainnet deployment
- Test thoroughly on testnet first
