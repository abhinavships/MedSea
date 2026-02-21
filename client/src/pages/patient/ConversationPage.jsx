import React, { useState } from 'react';
import Icon from '../../components/ui/Icon';

const SAMPLE_CONVERSATIONS = [
  { id: 1, doctor: "Dr. Alejandro Rios", lastMsg: "Your lab results look good. Continue the medication...", time: "2 mins", unread: true },
  { id: 2, doctor: "Dr. Laura Fuentes", lastMsg: "Schedule a follow-up appointment next month", time: "1 hour", unread: false },
  { id: 3, doctor: "Nurse Carmen Ortiz", lastMsg: "Reminder: Take your blood pressure daily", time: "3 hours", unread: false },
];

const SAMPLE_MESSAGES = [
  { id: 1, sender: "dr", name: "Dr. Rios", text: "How are you feeling today?", time: "10:30 AM" },
  { id: 2, sender: "patient", text: "I'm feeling better, thank you for asking", time: "10:35 AM" },
  { id: 3, sender: "dr", name: "Dr. Rios", text: "Great! Keep following the treatment plan.", time: "10:36 AM" },
];

export default function ConversationPage() {
  const [selectedChat, setSelectedChat] = useState(1);
  const [message, setMessage] = useState("");

  const handleSend = () => {
    if (message.trim()) {
      setMessage("");
    }
  };

  return (
    <div style={{ display: 'flex', gap: 20, padding: 28, height: 'calc(100vh - 120px)' }}>
      {/* Chat list sidebar */}
      <div style={{ width: 300, background: '#fff', borderRadius: 12, boxShadow: '0 2px 8px rgba(0,0,0,0.08)', display: 'flex', flexDirection: 'column' }}>
        <div style={{ padding: 16, borderBottom: '1px solid var(--border)' }}>
          <h3 style={{ margin: '0 0 12px', fontSize: 16 }}>Messages</h3>
          <div className="search-box" style={{ margin: 0 }}>
            <Icon name="search" size={14} color="var(--text-muted)" />
            <input placeholder="Search conversations..." style={{ width: '100%' }} />
          </div>
        </div>

        <div style={{ flex: 1, overflowY: 'auto' }}>
          {SAMPLE_CONVERSATIONS.map(conv => (
            <div
              key={conv.id}
              onClick={() => setSelectedChat(conv.id)}
              style={{
                padding: '12px 16px',
                borderLeft: selectedChat === conv.id ? '3px solid var(--s600)' : '3px solid transparent',
                background: selectedChat === conv.id ? 'var(--s50)' : 'transparent',
                cursor: 'pointer',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: 4 }}>
                <strong style={{ fontSize: 14 }}>{conv.doctor}</strong>
                <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{conv.time}</span>
              </div>
              <p style={{ margin: 0, fontSize: 12, color: 'var(--text-muted)', lineHeight: 1.4 }}>{conv.lastMsg.substring(0, 40)}...</p>
              {conv.unread && <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--s600)', marginTop: 6 }} />}
            </div>
          ))}
        </div>
      </div>

      {/* Chat area */}
      <div style={{ flex: 1, background: '#fff', borderRadius: 12, boxShadow: '0 2px 8px rgba(0,0,0,0.08)', display: 'flex', flexDirection: 'column' }}>
        {/* Header */}
        <div style={{ padding: 16, borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <h3 style={{ margin: '0 0 2px' }}>{SAMPLE_CONVERSATIONS[selectedChat - 1]?.doctor}</h3>
            <p style={{ margin: 0, fontSize: 12, color: 'var(--text-muted)' }}>Online</p>
          </div>
          <button className="btn btn-outline btn-sm">
            <Icon name="phone" size={14} />
          </button>
        </div>

        {/* Messages */}
        <div style={{ flex: 1, overflowY: 'auto', padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
          {SAMPLE_MESSAGES.map(msg => (
            <div key={msg.id} style={{ display: 'flex', justifyContent: msg.sender === 'patient' ? 'flex-end' : 'flex-start' }}>
              <div style={{
                maxWidth: '60%',
                background: msg.sender === 'patient' ? 'var(--s600)' : 'var(--s100)',
                color: msg.sender === 'patient' ? '#fff' : '#000',
                padding: '10px 14px',
                borderRadius: 12,
              }}>
                {msg.sender === 'dr' && <div style={{ fontSize: 11, fontWeight: 600, marginBottom: 4 }}>{msg.name}</div>}
                <p style={{ margin: 0, fontSize: 14 }}>{msg.text}</p>
                <div style={{ fontSize: 10, opacity: 0.7, marginTop: 4 }}>{msg.time}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Input */}
        <div style={{ padding: 16, borderTop: '1px solid var(--border)', display: 'flex', gap: 10 }}>
          <input
            className="form-input"
            placeholder="Type your message..."
            value={message}
            onChange={e => setMessage(e.target.value)}
            onKeyPress={e => e.key === 'Enter' && handleSend()}
            style={{ flex: 1, margin: 0 }}
          />
          <button className="btn btn-primary" onClick={handleSend}>
            <Icon name="send" size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}
