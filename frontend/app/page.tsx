'use client';

import { useState, useEffect } from 'react';
import { ethers } from 'ethers';

// Contract ABI - only the functions we need
const SPIN_AND_WIN_ABI = [
  "function spin() external",
  "function spinFee() view returns (uint256)",
  "function getContractBalance() view returns (uint256)",
  "event SpinResult(address indexed user, uint256 reward, uint256 random)"
];

const CUSD_ABI = [
  "function balanceOf(address) view returns (uint256)",
  "function approve(address spender, uint256 amount) returns (bool)",
  "function allowance(address owner, address spender) view returns (uint256)"
];

// Alfajores testnet addresses
const CUSD_ADDRESS = "0x874069Fa1Eb16D44d622F2e0Ca25eeA172369bC1";

export default function Home() {
  const [account, setAccount] = useState<string>('');
  const [balance, setBalance] = useState<string>('0');
  const [contractAddress, setContractAddress] = useState<string>('');
  const [spinning, setSpinning] = useState(false);
  const [result, setResult] = useState<string>('');
  const [error, setError] = useState<string>('');
  const [spinFee, setSpinFee] = useState<string>('0.1');

  useEffect(() => {
    // Load contract address from deployment
    fetch('/deployment.json')
      .then(res => res.json())
      .then(data => setContractAddress(data.address))
      .catch(() => setError('Contract not deployed yet'));
  }, []);

  const connectWallet = async () => {
    try {
      if (typeof window.ethereum === 'undefined') {
        setError('Please install MetaMask');
        return;
      }

      const provider = new ethers.BrowserProvider(window.ethereum as any);
      const accounts = await provider.send("eth_requestAccounts", []);
      setAccount(accounts[0]);

      // Check network
      const network = await provider.getNetwork();
      if (network.chainId !== 44787n) {
        setError('Please switch to Celo Alfajores testnet');
        return;
      }

      await updateBalance(accounts[0], provider);
    } catch (err: any) {
      setError(err.message);
    }
  };

  const updateBalance = async (address: string, provider: ethers.BrowserProvider) => {
    const cusdContract = new ethers.Contract(CUSD_ADDRESS, CUSD_ABI, provider);
    const bal = await cusdContract.balanceOf(address);
    setBalance(ethers.formatUnits(bal, 18));
  };

  const handleSpin = async () => {
    if (!contractAddress) {
      setError('Contract address not set');
      return;
    }

    setSpinning(true);
    setResult('');
    setError('');

    try {
      const provider = new ethers.BrowserProvider(window.ethereum as any);
      const signer = await provider.getSigner();
      
      const spinContract = new ethers.Contract(contractAddress, SPIN_AND_WIN_ABI, signer);
      const cusdContract = new ethers.Contract(CUSD_ADDRESS, CUSD_ABI, signer);

      // Get spin fee
      const fee = await spinContract.spinFee();
      
      // Check allowance
      const allowance = await cusdContract.allowance(account, contractAddress);
      
      if (allowance < fee) {
        setResult('Approving cUSD...');
        const approveTx = await cusdContract.approve(contractAddress, fee);
        await approveTx.wait();
      }

      // Spin
      setResult('Spinning...');
      const tx = await spinContract.spin();
      const receipt = await tx.wait();

      // Parse event
      const iface = new ethers.Interface(SPIN_AND_WIN_ABI);
      const log = receipt.logs.find((log: any) => {
        try {
          const parsed = iface.parseLog(log);
          return parsed?.name === 'SpinResult';
        } catch {
          return false;
        }
      });

      if (log) {
        const parsed = iface.parseLog(log);
        const reward = ethers.formatUnits(parsed?.args[1], 18);
        
        if (parseFloat(reward) > 0) {
          setResult(`🎉 You won ${reward} cUSD!`);
        } else {
          setResult('😢 You lost. Try again!');
        }
      }

      await updateBalance(account, provider);
    } catch (err: any) {
      setError(err.message || 'Transaction failed');
    } finally {
      setSpinning(false);
    }
  };

  return (
    <div className="container">
      <h1>🎰 Spin & Win</h1>
      <p className="subtitle">Win up to 5x your bet on Celo!</p>

      {!account ? (
        <button onClick={connectWallet}>Connect Wallet</button>
      ) : (
        <>
          <div className="wallet-info">
            <p><strong>Address:</strong></p>
            <p className="address">{account}</p>
            <p><strong>Balance:</strong> {parseFloat(balance).toFixed(4)} cUSD</p>
            <p><strong>Spin Fee:</strong> {spinFee} cUSD</p>
          </div>

          <button 
            className="spin-button"
            onClick={handleSpin} 
            disabled={spinning || !contractAddress}
          >
            {spinning ? '🎰 Spinning...' : '🎰 SPIN'}
          </button>

          {spinning && <div className="spinner"></div>}

          {result && (
            <div className={`result ${result.includes('won') ? 'win' : 'lose'}`}>
              {result}
            </div>
          )}
        </>
      )}

      {error && <div className="error">{error}</div>}

      <p style={{ marginTop: '30px', fontSize: '0.9rem', color: '#666' }}>
        Odds: 50% lose | 25% win 2x | 15% win 3x | 10% win 5x
      </p>
    </div>
  );
}
