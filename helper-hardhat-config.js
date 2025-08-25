const { ethers } = require("ethers");

// This is a helper file bellow is set to deploy to mainnet testnet
const networkConfig = {
  11155111: {
    name: "sepolia",
    subscriptionId: "3173",
    callbackGasLimit: "500000", // 500,000 gas
    interval: "30",
    ethUsdPriceFeed: "0x694AA1769357215DE4FAC081bf1f309aDC325306",
    vrfCoordinatorV2: "0x9DdfaCa8183c41ad55329BdeeD9F6A8d53168B1B",
    gasLane: "0x787d74caea10b2b357790d5b5247c2f63d1d91572a9846f780606e4d953677ae",
    entranceFee: ethers.parseEther("0.01"),
  },
 
  31337: {
    name: "localhost",
    subscriptionId: "588",
    interval: "30",
    gasLane: "0x474e34a077df58807dbe9c96d3c009b23b3c6d0cce433e59bbf5b34f823bc56c", // 30 gwei
    keepersUpdateInterval: "30",
    raffleEntranceFee: ethers.parseEther("0.01"), // 0.01 ETH
    callbackGasLimit: "500000", // 500,000 gas
  },
};

const developmentChains = ["hardhat", "localhost"];

const DECIMAL = 8;
const INITIAL_ANSWER = 200000000000;

module.exports = {
  networkConfig,
  developmentChains,
  DECIMAL,
  INITIAL_ANSWER
}
