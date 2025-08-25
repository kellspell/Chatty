import React from 'react';

const Channels = ({ channels, account, chatty, provider, currentChannel, setCurrentChannel }) => {

  const channelHandler = async (channel) => {
    setCurrentChannel(channel);
    
    if (!account) {
      console.log('Please connect your wallet first');
      return;
    }
    
    try {
      const hasJoined = await chatty.hasJoined(channel.channelId, account);
      console.log(`Has joined channel ${channel.name}:`, hasJoined);
      
      if (!hasJoined) {
        setCurrentChannel(channel); 
        console.log(`Joining channel ${channel.name} for ${channel.cost} wei`);
        const signer = await provider.getSigner();
        const tx = await chatty.connect(signer).mint(channel.channelId, { value: channel.cost });
        await tx.wait();
        setCurrentChannel(channel);
        console.log('Successfully joined channel!');
      }
    } catch (error) {
      console.error('Error handling channel:', error);
    }
    
    console.log(`💬 Switched to channel: ${channel.name}`);
  }
  return (
    <div className="channels">
      <div className="channels-content">
        <h2>Channels</h2>
        <div>
          {channels.map((channel, index) => (
            <div 
              key={index} 
              className={`channel-item ${currentChannel && currentChannel.channelId.toString() === channel.channelId.toString() ? 'active' : ''}`}
              onClick={() => channelHandler(channel)}
            >
              {channel.name}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Channels;
