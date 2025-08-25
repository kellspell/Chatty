import { useState, useEffect } from 'react';
import { ethers } from 'ethers';
import { io } from 'socket.io-client';

// Components
import Navigation from './components/Navigation';
import Servers from './components/Servers';
import Channels from './components/Channels';
import Messages from './components/Messages';

//ABIs
import Chatty from './abi/Chatty.json';

// Config
import config from './config.json';

// Socket
const socket = io('ws://localhost:3030');

function App() {
  const [account, setAccount] = useState(null);
  const [provider, setProvider] = useState(null);
  const [chatty, setChatty] = useState(null);
  const [channels, setChannel] = useState([]);
  const [currentChannel, setCurrentChannel] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [messages, setMessages] = useState([]);

  const loadBlockchainData = async () => {
    console.log('🚀 Starting loadBlockchainData...');
    
    try {
      if (!window.ethereum) {
        console.error('❌ MetaMask not detected');
        return;
      }
      console.log('✅ MetaMask detected');

      const provider = new ethers.BrowserProvider(window.ethereum);
      console.log('✅ Provider created:', provider);
      setProvider(provider);

      const network = await provider.getNetwork();
      console.log('🌐 Network detected:', {
        chainId: network.chainId.toString(),
        name: network.name
      });

      // Check if we have config for this network
      const networkConfig = config[network.chainId.toString()];
      console.log('⚙️ Network config:', networkConfig);
      console.log('🔍 All available configs:', config);
      
      if (!networkConfig || !networkConfig.Chatty) {
        console.error('❌ No contract configuration found for network:', network.chainId.toString());
        console.log('Available networks in config:', Object.keys(config));
        console.error('🚨 Please switch to localhost network (Chain ID 31337) in MetaMask or add config for your current network');
        return;
      }

      const contractAddress = networkConfig.Chatty.address;
      console.log('📄 Contract address:', contractAddress);

      const chatty = new ethers.Contract(contractAddress, Chatty.abi, provider);
      console.log('🤝 Contract instance created:', chatty);
      setChatty(chatty);

      // Check if contract exists at this address
      const code = await provider.getCode(contractAddress);
      console.log('📋 Contract code length:', code.length);
      console.log('📋 Contract code:', code.substring(0, 100) + '...');
      
      if (code === '0x') {
        console.error('❌ No contract deployed at address:', contractAddress);
        console.error('🔧 Please deploy the contract first using: npx hardhat run scripts/deploy.js --network localhost');
        return;
      }

      const totalChannels = await chatty.channelCount();
      const totalChannel = []

      for (var i = 1; i <= totalChannels; i++) {
        const channel = await chatty.getChannel(i);
        totalChannel.push(channel);
      }
      setChannel(totalChannel);
      console.log('✅ Channels loaded:', totalChannel);

      window.ethereum.on('accountsChanged', async () => {
        window.location.reload();
      });
    } catch (error) {
      console.error('❌ Error loading blockchain data:', error);
      console.error('Error details:', {
        message: error.message,
        code: error.code,
        stack: error.stack
      });
    }
  };

  const initializeProvider = async () => {
    try {
      if (window.ethereum) {
        const provider = new ethers.BrowserProvider(window.ethereum);
        setProvider(provider);
      } else {
        console.error('MetaMask not detected');
      }
    } catch (error) {
      console.error('Error initializing provider:', error);
    }
  };

  const connectWallet = async () => {
    console.log('Connect wallet button clicked');
    
    try {
      if (!window.ethereum) {
        alert('Please install MetaMask to use this application');
        return;
      }

      console.log('MetaMask detected, requesting accounts...');
      
      // Check if already connected to this site
      const existingAccounts = await window.ethereum.request({ 
        method: 'eth_accounts' 
      });
      
      console.log('Existing accounts:', existingAccounts);
      
      if (existingAccounts.length > 0) {
        // Already connected - just connect in our app
        const account = ethers.getAddress(existingAccounts[0]);
        console.log('Using existing connection, setting account:', account);
        
        setAccount(account);
        setIsConnected(true);
        
        // Store connection state in localStorage
        localStorage.setItem('walletConnected', 'true');
        localStorage.setItem('connectedAccount', account);
        
        console.log('Wallet connected successfully (using existing MetaMask connection)');
        return;
      }
      
      // Not connected yet - this will show the popup
      const accounts = await window.ethereum.request({ 
        method: 'eth_requestAccounts' 
      });
      
      console.log('Requested accounts:', accounts);
      
      if (accounts.length > 0) {
        const account = ethers.getAddress(accounts[0]);
        console.log('Setting account:', account);
        
        setAccount(account);
        setIsConnected(true);
        
        // Store connection state in localStorage
        localStorage.setItem('walletConnected', 'true');
        localStorage.setItem('connectedAccount', account);
        
        console.log('Wallet connected successfully');
      } else {
        console.log('No accounts returned');
      }
    } catch (error) {
      console.error('Error connecting to wallet:', error);
      
      if (error.code === 4001) {
        console.log('User rejected the connection request');
        alert('Connection cancelled by user');
      } else if (error.code === -32002) {
        alert('Connection request is already pending. Please check MetaMask.');
      } else {
        alert(`Connection error: ${error.message}`);
      }
    }
  };

  const disconnectWallet = async () => {
    try {
      setAccount(null);
      setIsConnected(false);
      // Clear localStorage
      localStorage.removeItem('walletConnected');
      localStorage.removeItem('connectedAccount');
      console.log('Wallet disconnected successfully');
      
      // Show instructions to user about disconnecting from MetaMask
      alert('To fully disconnect, please also disconnect this site from MetaMask:\n\n1. Open MetaMask extension\n2. Click the 3 dots menu\n3. Go to "Connected sites"\n4. Find localhost:3000 and disconnect');
    } catch (error) {
      console.error('Error disconnecting wallet:', error);
    }
  };

  const checkWalletConnection = async () => {
    try {
      // Only reconnect if user previously connected and it's stored in localStorage
      const wasConnected = localStorage.getItem('walletConnected');
      if (wasConnected === 'true' && window.ethereum) {
        const accounts = await window.ethereum.request({ 
          method: 'eth_accounts' 
        });
        if (accounts.length > 0) {
          const account = ethers.getAddress(accounts[0]);
          const storedAccount = localStorage.getItem('connectedAccount');
          
          // Only auto-connect if the current account matches the stored one
          if (account === storedAccount) {
            setAccount(account);
            setIsConnected(true);
          } else {
            // Clear stored data if account changed
            localStorage.removeItem('walletConnected');
            localStorage.removeItem('connectedAccount');
          }
        } else {
          // Clear stored data if no accounts
          localStorage.removeItem('walletConnected');
          localStorage.removeItem('connectedAccount');
        }
      }
    } catch (error) {
      console.error('Error checking wallet connection:', error);
    }
  };

  useEffect(() => {
    initializeProvider();
    checkWalletConnection();
    loadBlockchainData();

    socket.on('connect', () => {
      console.log('🔌 Connected to socket server');
      // Request messages when connected
      socket.emit('get messages');
    });

    socket.on('new message', (messages) => {
      console.log('new message received... ', messages);
      setMessages(messages);
    });

    socket.on('get messages', (messages) => {
      console.log('📨 Messages received:', messages);
      setMessages(messages);
    });

    return () => {
      socket.off('connect');
      socket.off('new message');
      socket.off('get messages');
    };
  }, []);

  useEffect(() => {
    if (account && !isConnected) {
      setIsConnected(true);
    }

    // Listen for account changes
    if (window.ethereum) {
      window.ethereum.on('accountsChanged', (accounts) => {
        if (accounts.length > 0 && isConnected) {
          const newAccount = ethers.getAddress(accounts[0]);
          setAccount(newAccount);
          localStorage.setItem('connectedAccount', newAccount);
        } else {
          // User disconnected from MetaMask
          setAccount(null);
          setIsConnected(false);
          localStorage.removeItem('walletConnected');
          localStorage.removeItem('connectedAccount');
        }
      });

      window.ethereum.on('chainChanged', () => {
        window.location.reload();
      });
    }

    // Cleanup listeners
    return () => {
      if (window.ethereum) {
        window.ethereum.removeAllListeners('accountsChanged');
        window.ethereum.removeAllListeners('chainChanged');
      }
    };
  }, [isConnected]);

  return (
    <div className="App">
      <Navigation 
        account={account} 
        setAccount={setAccount} 
        connectWallet={connectWallet}
        disconnectWallet={disconnectWallet}
      />
      <main>
        <Servers />
        <Channels
          channels={channels}
          account={account}
          chatty={chatty}
          provider={provider}
          currentChannel={currentChannel}
          setCurrentChannel={setCurrentChannel} 
        />
        <Messages 
          messages={messages} 
          account={account} 
          currentChannel={currentChannel} 
        />
      </main>
    </div>
  );
}

export default App; 
