// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";

contract Chatty is ERC721 {
    // State variables
    address public owner;
    uint256 public channelCount;
    uint256 public totalSupply;

    // Events
    event ChannelCreated(uint256 _channelId);
    event ChannelJoined(uint256 _channelId);
    event ChannelLeft(uint256 _channelId);
    event Withdrawal(address _to, uint256 _amount);

    // Structs
    struct Channel {
        uint256 channelId;
        string name;
        string description;
        string imageUrl;
        uint256 cost;
        address creator;
        uint256 createdAt;
    }

    // Mappings
    mapping(uint256 => Channel) public channels;
    mapping(uint256 => mapping(address => bool)) public hasJoined;

    // Modifiers
    modifier onlyOwner() {
        require(msg.sender == owner, "You are not the owner");
        _;
    }

    constructor(
        string memory _name,
        string memory _symbol
    ) ERC721(_name, _symbol) {
        owner = msg.sender;
    }

    function createChannel(
        string memory _name,
        string memory _description,
        string memory _imageUrl,
        uint256 _cost,
        address _creator,
        uint256 _createdAt
    ) public onlyOwner {
        channelCount++;
        channels[channelCount] = Channel(
            channelCount,
            _name,
            _description,
            _imageUrl,
            _cost,
            _creator,
            _createdAt
        );
        _mint(_creator, channelCount);

        emit ChannelCreated(channelCount);
    }

    function mint(uint256 _id) public payable {
        require(_id <= channelCount && _id > 0);
        require(msg.value == channels[_id].cost);
        require(hasJoined[_id][msg.sender] == false);

        //Join Channel
        hasJoined[_id][msg.sender] = true;

        // Mint NFT
        totalSupply++;
        _safeMint(msg.sender, channelCount + totalSupply);

        emit ChannelJoined(_id);
    }

    function getChannel(
        uint256 _channelId
    ) external view returns (Channel memory) {
        return channels[_channelId];
    }

    function withdraw() public onlyOwner {
        (bool success, ) = owner.call{value: address(this).balance}("");
        require(success);

        emit Withdrawal(owner, address(this).balance);
    }
}
