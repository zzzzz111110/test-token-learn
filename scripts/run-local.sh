#!/bin/bash
npx hardhat node &
sleep 2
npx hardhat run scripts/deploy.js --network localhost
npx hardhat run scripts/simulateSwap.js --network localhost
