const { expect } = require('chai');
const { N } = require('ethers');
const { ethers } = require("hardhat");

const tokens = (n) => {
  return ethers.parseUnits(n.toString(), 'ether');
}

describe('Chatty', () => {
  let chatty;
  let deployer, user;
  const Name = "Chatty";
  const Symbol = "CHT";

  beforeEach(async () => {
    // Get Signers
    [deployer, user] = await ethers.getSigners();
    // Deploy Chatty Contract
    const Chatty = await ethers.getContractFactory('Chatty');
    chatty = await Chatty.deploy(Name, Symbol);

    // Create Channels
    const transaction = await chatty.connect(deployer).createChannel(
    "General",
    "A place for general discussions",
    "https://example.com",
    tokens(1),
    deployer.address,
    Math.floor(Date.now() / 1000) + 86400
  );
  await transaction.wait(); 
    
  });
  
  describe('Deployment', () => {
    
    it("Sets Name", async () => {
      // Fetch Name
      let result = await chatty.name();
      // Check Name
      expect(result).to.equal(Name);
    });

    it("Sets Symbol", async () => {
      
      // Fetch Symbol
      let result = await chatty.symbol();
      // Check Symbol
      expect(result).to.equal(Symbol);
    });

    it("Sets Owner", async () => {
      // Fetch Owner
      const result = await chatty.owner();
      // Check Owner
      expect(result).to.equal(deployer.address);
    }); 
  });

  describe("Creating Channels", () => { 
    it("Returns total Number of Channels", async () => {
      const result = await chatty.channelCount();
      expect(result).to.equal(1n);
    });
    it("Returns Channel Details", async () => {
      const channel = await chatty.getChannel(1);
      expect(channel.name).to.equal("General");
      expect(channel.description).to.equal("A place for general discussions");
      expect(channel.imageUrl).to.equal("https://example.com");
      expect(channel.cost).to.equal(tokens(1));
      expect(channel.creator).to.equal(deployer.address);
      expect(Number(channel.createdAt)).to.be.greaterThan(Math.floor(Date.now() / 1000));
    });
  });

  describe("Joining Channels", () => {
    const ID = 1;
    const AMOUNT = ethers.parseUnits("1", "ether");

    beforeEach(async () => {
      const transaction = await chatty.connect(user).mint(ID, { value: AMOUNT });
      await transaction.wait();
    });

    it("join the user", async () => {
      const result = await chatty.hasJoined(ID, user.address);
      expect(result).to.equal(true);
    });

    it("Increases total supply", async () => {
      const result = await chatty.totalSupply();
      expect(result).to.equal(1n);
    });

    it("Updates the contract balance", async () => {
      const result = await ethers.provider.getBalance(await chatty.getAddress());
      expect(result).to.equal(AMOUNT);
    });
  });

  describe("Withdrawing", () => {
    const ID = 1;
    const AMOUNT = ethers.parseUnits("1", "ether");
    let balanceBefore;

    beforeEach(async () => {
      balanceBefore = await ethers.provider.getBalance(deployer.address);

      let transaction = await chatty.connect(user).mint(ID, { value: AMOUNT });
      await transaction.wait();

      transaction = await chatty.connect(deployer).withdraw();
      await transaction.wait();
    });

    it("Updates the owner balance", async () => {
      const balanceAfter = await ethers.provider.getBalance(deployer.address);
      expect(balanceAfter > balanceBefore).to.be.true;
    });

    it("Updates the contract balance", async () => {
      const result = await ethers.provider.getBalance(await chatty.getAddress());
      expect(result).to.equal(0n);
    });
  });
});
