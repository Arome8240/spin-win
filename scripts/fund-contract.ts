import { ethers } from "hardhat";
import * as fs from "fs";

async function main() {
  // Load deployment info
  const deploymentInfo = JSON.parse(fs.readFileSync("deployment.json", "utf8"));
  const contractAddress = deploymentInfo.address;
  const cusdAddress = deploymentInfo.cusdAddress;

  console.log("Funding contract at:", contractAddress);

  const [signer] = await ethers.getSigners();
  
  // cUSD contract
  const cusdAbi = [
    "function transfer(address to, uint256 amount) returns (bool)",
    "function balanceOf(address) view returns (uint256)"
  ];
  
  const cusd = new ethers.Contract(cusdAddress, cusdAbi, signer);
  
  // Fund with 10 cUSD
  const amount = ethers.parseUnits("10", 18);
  
  console.log("Transferring", ethers.formatUnits(amount, 18), "cUSD to contract...");
  const tx = await cusd.transfer(contractAddress, amount);
  await tx.wait();
  
  const balance = await cusd.balanceOf(contractAddress);
  console.log("Contract balance:", ethers.formatUnits(balance, 18), "cUSD");
  console.log("Contract funded successfully!");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
