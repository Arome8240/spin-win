import { ethers } from "hardhat";

async function main() {
  // Alfajores cUSD token address
  const CUSD_ADDRESS = "0x874069Fa1Eb16D44d622F2e0Ca25eeA172369bC1";
  
  // Spin fee: 0.1 cUSD (18 decimals)
  const SPIN_FEE = ethers.parseUnits("0.1", 18);

  console.log("Deploying SpinAndWin contract...");
  console.log("cUSD Address:", CUSD_ADDRESS);
  console.log("Spin Fee:", ethers.formatUnits(SPIN_FEE, 18), "cUSD");

  const SpinAndWin = await ethers.getContractFactory("SpinAndWin");
  const spinAndWin = await SpinAndWin.deploy(CUSD_ADDRESS, SPIN_FEE);

  await spinAndWin.waitForDeployment();

  const address = await spinAndWin.getAddress();
  console.log("SpinAndWin deployed to:", address);
  
  // Save deployment info
  const fs = await import("fs");
  const deploymentInfo = {
    address: address,
    cusdAddress: CUSD_ADDRESS,
    spinFee: SPIN_FEE.toString(),
    network: "alfajores",
    deployedAt: new Date().toISOString()
  };
  
  fs.writeFileSync(
    "deployment.json",
    JSON.stringify(deploymentInfo, null, 2)
  );
  
  console.log("Deployment info saved to deployment.json");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
