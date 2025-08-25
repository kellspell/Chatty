// Imports
const { ethers, run, network } = require("hardhat");

// Utility function to convert tokens
const tokens = (n) => {
  return ethers.parseUnits(n.toString(), 'ether');
};


// async main
async function main() {
  //Setup accounts & variables
  const [deployer] = await ethers.getSigners();
  const Name = "Chatty";
  const Symbol = "CHT";
  
  // Deploy contract
  const Chatty = await ethers.getContractFactory("Chatty");
  const chatty = await Chatty.deploy(Name, Symbol);
  await chatty.waitForDeployment();
  console.log("Chatty deployed to:", await chatty.getAddress());

  const CHANNEL_NAME = ["Channel 0", "Channel 1", "Channel 2"];
  const CHANNEL_DESCRIPTION = ["Description 0", "Description 1", "Description 2"];
  const CHANNEL_IMAGE_URL = ["https://ipfs.io/ipfs/QmQv6ze1JzqZ3rVVP2vvEzWuW8WqVpA9J9qZdWuVpA9J9qZdWu", "https://ipfs.io/ipfs/QmQv6ze1JzqZ3rVVP2vvEzWuW8WqVpA9J9qZdWuVpA9J9qZdWu", "https://ipfs.io/ipfs/QmQv6ze1JzqZ3rVVP2vvEzWuW8WqVpA9J9qZdWuVpA9J9qZdWu"];
  const CHANNEL_COST = [tokens(1), tokens(2), tokens(3)];
  const CHANNEL_CREATOR = [ deployer.address, deployer.address, deployer.address ];
  const CHANNEL_CREATED_AT = Date.now();

  // Create 3 Channels 
  for (var i = 0; i < 3; i++) {
    const tx = await chatty.createChannel(CHANNEL_NAME[i], CHANNEL_DESCRIPTION[i], CHANNEL_IMAGE_URL[i], CHANNEL_COST[i], CHANNEL_CREATOR[i], CHANNEL_CREATED_AT);
    await tx.wait();
    console.log(`Channel created "${CHANNEL_NAME[i]}`);
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
})
