#!/bin/bash

echo "🎰 Spin & Win Setup Script"
echo "=========================="
echo ""

# Install root dependencies
echo "📦 Installing contract dependencies..."
pnpm install

# Install frontend dependencies
echo "📦 Installing frontend dependencies..."
cd frontend
pnpm install
cd ..

echo ""
echo "✅ Setup complete!"
echo ""
echo "Next steps:"
echo "1. Create .env file with CELO_PRIVATE_KEY"
echo "2. Get test tokens from https://faucet.celo.org"
echo "3. Deploy contract: npx hardhat run scripts/deploy-spin.ts --network alfajores"
echo "4. Fund contract: npx hardhat run scripts/fund-contract.ts --network alfajores"
echo "5. Copy deployment: cp deployment.json frontend/public/deployment.json"
echo "6. Run frontend: cd frontend && pnpm dev"
echo ""
echo "📖 See SPIN_AND_WIN_SETUP.md for detailed instructions"
