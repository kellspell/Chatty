require("@nomicfoundation/hardhat-ethers");
// require("./task/block-number");
require("dotenv").config();
require("hardhat-gas-reporter")


const { JsonRpcProvider } = require("ethers");

/** @type import('hardhat/config').HardhatUserConfig */

const ALCHEMY_API_URL = process.env.ALCHEMY_API_URL;
const ETHERSCAN_API_KEY = process.env.ETHERSCAN_API_KEY;
const COINMARKETCAP_API_KEY = process.env.COINMARKETCAP_API_KEY;


// Debug: Print the API URL (without showing any sensitive information)
console.log("API URL being used:", ALCHEMY_API_URL);

// Function to check the chain ID of the RPC endpoint
async function checkChainId() {
  try {
    const provider = new JsonRpcProvider(ALCHEMY_API_URL);
    const network = await provider.getNetwork();
    console.log("Detected chain ID:", network.chainId);
    return network.chainId;
  } catch (error) {
    console.error("Error checking chain ID:", error.message);
    return null;
  }
}

// Execute the check
checkChainId().then(chainId => {
  console.log("Chain ID check complete. Detected:", chainId);
});

module.exports = {
  networks: {
    sepolia: {
      url: process.env.ALCHEMY_API_URL,
      accounts: [process.env.PRIVATE_KEY_METAMASK],
      chainId: 11155111,
    },
    localhost: {
      url: "http://127.0.0.1:8545",
      chainId: 31337,
    },
  },
  solidity: "0.8.20",
  etherscan: {
    apiKey: process.env.ETHERSCAN_API_KEY,
  },
  gasReporter: {
    enabled: false ,
    outputFile: "gas-report.txt",
    noColors: true,
    currency: "GBP",
    token: "ETH",
    coinmarketcap: process.env.COINMARKETCAP_API_KEY,
    etherscan: process.env.ETHERSCAN_API_KEY
  },
};
