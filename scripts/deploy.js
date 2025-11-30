const fs = require("fs");

async function main() {
  const [deployer] = await ethers.getSigners();

  const TestToken = await ethers.getContractFactory("TestToken");
  const MockUSD = await ethers.getContractFactory("MockUSD");
  const AMM = await ethers.getContractFactory("ConstantProductAMM");

  // Deploy tokens
  const token = await TestToken.deploy();
  const usd = await MockUSD.deploy();

  await token.waitForDeployment();
  await usd.waitForDeployment();

  const tokenAddress = await token.getAddress();
  const usdAddress = await usd.getAddress();

  // Deploy AMM with the token addresses
  const amm = await AMM.deploy(tokenAddress, usdAddress);
  await amm.waitForDeployment();
  const ammAddress = await amm.getAddress();

  console.log("Token:", tokenAddress);
  console.log("USD:", usdAddress);
  console.log("AMM:", ammAddress);

  // Approvals (ethers v6 style)
  await token.connect(deployer).approve(ammAddress, ethers.MaxUint256);
  await usd.connect(deployer).approve(ammAddress, ethers.MaxUint256);

  // Add crazy liquidity: huge token, tiny USD
  await amm.addLiquidity(
    ethers.parseEther("900000"), // HUGE token liquidity
    ethers.parseEther("50")      // TINY USD liquidity
  );

  const price = await amm.getPrice();
  console.log("Price (derived):", price.toString());

  // Save addresses
  fs.writeFileSync(
    "deployed.json",
    JSON.stringify(
      {
        token: tokenAddress,
        usd: usdAddress,
        amm: ammAddress
      },
      null,
      2
    )
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
