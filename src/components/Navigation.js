import React from 'react';
import Logo from './Logo';

const Navigation = ({account, setAccount, connectWallet, disconnectWallet}) => {
  const formatAddress = (address) => {
    if (!address) return '';
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  return (
    <nav className="navigation">
      <div className="nav__brand">
        <Logo size="large" />
      </div>
      <div className="nav__account">
        {account ? (
          <button 
            type="button" 
            className='nav__disconnect btn btn-secondary'
            onClick={disconnectWallet}
            title="Click to disconnect wallet"
          >
            <div className="nav__disconnect-content">
              <span className="nav__disconnect-address">{formatAddress(account)}</span>
              <span className="nav__disconnect-text">Disconnect</span>
            </div>
          </button>
        ) : (
          <button 
            type="button" 
            className='nav__connect btn btn-primary'
            onClick={connectWallet}
          >
            Connect Wallet
          </button>
        )}
      </div>
    </nav>
  );
};

export default Navigation;
