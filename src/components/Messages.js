import React, { useState, useEffect, useRef } from 'react';
import { io } from 'socket.io-client';

const socket = io('ws://localhost:3030');

const Messages = ({ messages, account, currentChannel }) => {
  const [messageText, setMessageText] = useState('');
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ 
      behavior: "smooth",
      block: "end",
      inline: "nearest"
    });
  };

  const filteredMessages = messages.filter(
    message => currentChannel && message.channel === currentChannel.channelId.toString()
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      scrollToBottom();
    }, 100);
    
    return () => clearTimeout(timer);
  }, [messages]);

  // Smooth scroll when new messages arrive
  useEffect(() => {
    if (filteredMessages.length > 0) {
      const timer = setTimeout(() => {
        scrollToBottom();
      }, 150);
      
      return () => clearTimeout(timer);
    }
  }, [filteredMessages.length]);

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (messageText.trim() && account && currentChannel) {
      const newMessage = {
        channel: currentChannel.channelId.toString(),
        account: account,
        text: messageText.trim(),
        timestamp: new Date().toISOString()
      };
      
      socket.emit('new message', newMessage);
      setMessageText('');
    }
  };

  const formatAddress = (address) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  const formatTimestamp = (timestamp) => {
    if (!timestamp) return '';
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="messages">
      <div className="messages-content">
        {currentChannel ? (
          <>
            <h2>#{currentChannel.name}</h2>
            <div className="messages-list">
              {filteredMessages.length > 0 ? (
                filteredMessages.map((message, index) => (
                  <div key={index} className="message-item fade-in">
                    <div className="message-author">
                      {formatAddress(message.account)}
                      {message.account === account && " (You)"}
                    </div>
                    <div className="message-content">{message.text}</div>
                    {message.timestamp && (
                      <div className="message-timestamp">
                        {formatTimestamp(message.timestamp)}
                      </div>
                    )}
                  </div>
                ))
              ) : (
                <div className="loading">
                  No messages in this channel yet. Be the first to say hello! 👋
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
          </>
        ) : (
          <>
            <h2>Messages</h2>
            <div className="loading">
              Select a channel to start chatting 💬
            </div>
          </>
        )}
      </div>
      
      {currentChannel && account && (
        <div className="message-input-container">
          <form onSubmit={handleSendMessage}>
            <input
              type="text"
              className="message-input"
              placeholder={`Message #${currentChannel.name}`}
              value={messageText}
              onChange={(e) => setMessageText(e.target.value)}
              maxLength={500}
            />
          </form>
        </div>
      )}
    </div>
  );
};

export default Messages;