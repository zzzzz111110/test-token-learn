const fs = require("fs");

async function main() {
  console.log("Starting swap simulation...");

  // Read addresses from deploy step
  const deployed = JSON.parse(fs.readFileSync("deployed.json", "utf8"));

  const amm = await ethers.getContractAt("ConstantProductAMM", deployed.amm);
  const token = await ethers.getContractAt("TestToken", deployed.token);
  const usd = await ethers.getContractAt("MockUSD", deployed.usd);

  const [deployer, trader] = await ethers.getSigners();

  console.log("Trader:", trader.address);

  // Give trader some LEBW tokens
  const tx1 = await token.transfer(trader.address, ethers.parseEther("1000"));
  await tx1.wait();

  // Approve AMM to spend trader tokens
  const tx2 = await token
    .connect(trader)
    .approve(deployed.amm, ethers.MaxUint256);
  await tx2.wait();

  const priceBefore = await amm.getPrice();
  console.log("Price before:", priceBefore.toString());

  const balanceBefore = await usd.balanceOf(trader.address);
  console.log("Trader mUSD before:", balanceBefore.toString());

  // Do a real sell of 100 tokens
  const tx3 = await amm
    .connect(trader)
    .sellTokens(ethers.parseEther("100"));
  await tx3.wait();

  const balanceAfter = await usd.balanceOf(trader.address);
  console.log("Trader mUSD after:", balanceAfter.toString());

  const received = balanceAfter - balanceBefore;
  console.log(
    "USD received for selling 100 tokens:",
    received.toString()
  );

  const priceAfter = await amm.getPrice();
  console.log("Price after:", priceAfter.toString());
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
