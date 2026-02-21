import React, { useState, useRef } from 'react';
import Icon from '../../components/ui/Icon';

const SAMPLE_CONVERSATIONS = [
  { id: 1, doctor: "Dr. Alejandro Rios", specialty: "Internal Medicine", lastMsg: "Your lab results look good. Continue the medication...", time: "2 mins", unread: true },
  { id: 2, doctor: "Dr. Laura Fuentes", specialty: "Cardiology", lastMsg: "Schedule a follow-up appointment next month", time: "1 hour", unread: false },
  { id: 3, doctor: "Nurse Carmen Ortiz", specialty: "Nursing Care", lastMsg: "Reminder: Take your blood pressure daily", time: "3 hours", unread: false },
];

const SAMPLE_MESSAGES = [
  { id: 1, sender: "dr", name: "Dr. Rios", text: "How are you feeling today?", time: "10:30 AM" },
  { id: 2, sender: "patient", text: "I'm feeling better, thank you for asking", time: "10:35 AM" },
  { id: 3, sender: "dr", name: "Dr. Rios", text: "Great! Keep following the treatment plan.", time: "10:36 AM" },
];

export default function ConversationPage() {
  const [selectedChat, setSelectedChat] = useState(1);
  const [message, setMessage] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [showDoctorList, setShowDoctorList] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recordedAudio, setRecordedAudio] = useState(null);
  const [uploadedFile, setUploadedFile] = useState(null);
  const [description, setDescription] = useState("");
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const fileInputRef = useRef(null);

  const currentDoctor = SAMPLE_CONVERSATIONS[selectedChat - 1];
  const filteredDoctors = SAMPLE_CONVERSATIONS.filter(doc =>
    doc.doctor.toLowerCase().includes(searchQuery.toLowerCase()) ||
    doc.specialty.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSend = () => {
    if (message.trim()) {
      setMessage("");
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data);
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        setRecordedAudio({
          blob: audioBlob,
          url: URL.createObjectURL(audioBlob),
        });
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (err) {
      console.error('Error accessing microphone:', err);
      alert('Unable to access microphone. Check permissions.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setUploadedFile({
        name: file.name,
        size: (file.size / 1024).toFixed(2),
        type: file.type.split('/')[0],
        file,
      });
    }
  };

  const clearMedia = () => {
    setRecordedAudio(null);
    setUploadedFile(null);
    setDescription("");
  };

  const handleSendMedia = () => {
    if ((recordedAudio || uploadedFile) && description.trim()) {
      console.log('Sending:', { recordedAudio, uploadedFile, description });
      clearMedia();
    } else if (recordedAudio || uploadedFile) {
      console.log('Sending:', { recordedAudio, uploadedFile, description: description || '(no description)' });
      clearMedia();
    }
  };

  return (
    <div style={{ minHeight: 'calc(100vh - 120px)', background: '#f8f9fb', padding: 28 }}>
      {/* Responsive Grid Layout */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 20 }}>
        
        {/* Chat Section */}
        <div style={{ background: '#fff', borderRadius: 12, boxShadow: '0 2px 8px rgba(0,0,0,0.08)', display: 'flex', flexDirection: 'column', minHeight: '500px', order: 1 }}>
          {/* Search & Doctor Selection */}
          <div style={{ padding: 16, borderBottom: '1px solid var(--border)', flexShrink: 0 }}>
            <div className="search-box" style={{ margin: 0, marginBottom: 8 }}>
              <Icon name="search" size={14} color="var(--text-muted)" />
              <input
                placeholder="Search doctors..."
                value={searchQuery}
                onChange={e => {
                  setSearchQuery(e.target.value);
                  setShowDoctorList(true);
                }}
                onFocus={() => setShowDoctorList(true)}
                style={{ width: '100%' }}
              />
            </div>

            {/* Doctor dropdown list */}
            {showDoctorList && (
              <div style={{
                background: 'var(--s50)',
                borderRadius: 8,
                border: '1px solid var(--border)',
                maxHeight: 180,
                overflowY: 'auto',
                position: 'relative',
                zIndex: 10,
              }}>
                {filteredDoctors.length === 0 ? (
                  <div style={{ padding: 12, fontSize: 12, color: 'var(--text-muted)', textAlign: 'center' }}>
                    No doctors found
                  </div>
                ) : (
                  filteredDoctors.map(doc => (
                    <div
                      key={doc.id}
                      onClick={() => {
                        setSelectedChat(doc.id);
                        setSearchQuery("");
                        setShowDoctorList(false);
                      }}
                      style={{
                        padding: '10px 12px',
                        borderBottom: '1px solid var(--border)',
                        cursor: 'pointer',
                        background: selectedChat === doc.id ? 'var(--s100)' : 'transparent',
                        transition: 'all .2s',
                      }}
                      onMouseEnter={e => e.currentTarget.style.background = 'var(--s100)'}
                      onMouseLeave={e => e.currentTarget.style.background = selectedChat === doc.id ? 'var(--s100)' : 'transparent'}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                        <strong style={{ fontSize: 12 }}>{doc.doctor}</strong>
                        <span style={{ fontSize: 10, color: 'var(--s500)' }}>Available</span>
                      </div>
                      <p style={{ margin: '2px 0 0', fontSize: 11, color: 'var(--text-muted)' }}>{doc.specialty}</p>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>

          {/* Current Doctor Info */}
          {currentDoctor && (
            <div style={{ padding: 14, background: 'var(--s50)', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexShrink: 0, flexWrap: 'wrap' }}>
              <div>
                <h3 style={{ margin: 0, fontSize: 14 }}>{currentDoctor.doctor}</h3>
                <p style={{ margin: '2px 0 0', fontSize: 11, color: 'var(--text-muted)' }}>Online · {currentDoctor.specialty}</p>
              </div>
              <button className="btn btn-outline btn-sm" style={{ fontSize: 11 }}>
                <Icon name="phone" size={12} />
              </button>
            </div>
          )}

          {/* Messages */}
          <div style={{ flex: 1, overflowY: 'auto', padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
            {SAMPLE_MESSAGES.map(msg => (
              <div key={msg.id} style={{ display: 'flex', justifyContent: msg.sender === 'patient' ? 'flex-end' : 'flex-start' }}>
                <div style={{
                  maxWidth: '70%',
                  background: msg.sender === 'patient' ? 'var(--s600)' : 'var(--s100)',
                  color: msg.sender === 'patient' ? '#fff' : '#000',
                  padding: '10px 14px',
                  borderRadius: 12,
                }}>
                  {msg.sender === 'dr' && <div style={{ fontSize: 11, fontWeight: 600, marginBottom: 4 }}>{msg.name}</div>}
                  <p style={{ margin: 0, fontSize: 13 }}>{msg.text}</p>
                  <div style={{ fontSize: 10, opacity: 0.7, marginTop: 4 }}>{msg.time}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Text Message Input */}
          <div style={{ padding: 16, borderTop: '1px solid var(--border)', display: 'flex', gap: 10, flexShrink: 0 }}>
            <input
              className="form-input"
              placeholder="Type your message..."
              value={message}
              onChange={e => setMessage(e.target.value)}
              onKeyPress={e => e.key === 'Enter' && handleSend()}
              style={{ flex: 1, margin: 0, fontSize: 13 }}
            />
            <button className="btn btn-primary" onClick={handleSend}>
              <Icon name="send" size={14} />
            </button>
          </div>
        </div>

        {/* Media Upload Section */}
        <div style={{ background: '#fff', borderRadius: 12, boxShadow: '0 2px 8px rgba(0,0,0,0.08)', display: 'flex', flexDirection: 'column', minHeight: '500px', padding: 16, order: 2, overflow: 'hidden' }}>
          <h4 style={{ margin: '0 0 14px', fontSize: 14, flexShrink: 0 }}>Send Media</h4>

          <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 14 }}>
            {/* Audio Recording Section */}
            <div style={{ background: 'var(--s50)', borderRadius: 10, padding: 12, flexShrink: 0 }}>
              <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 10 }}>Record Audio</div>
              {!recordedAudio ? (
                <button
                  className={`btn ${isRecording ? 'btn-danger' : 'btn-primary'}`}
                  onClick={isRecording ? stopRecording : startRecording}
                  style={{ width: '100%', fontSize: 12 }}
                >
                  <Icon name={isRecording ? 'stop' : 'mic'} size={13} />
                  {isRecording ? 'Stop Recording' : 'Start Recording'}
                </button>
              ) : (
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <audio
                    src={recordedAudio.url}
                    controls
                    style={{ flex: 1, height: 24 }}
                  />
                  <button
                    className="btn btn-outline btn-sm"
                    onClick={() => setRecordedAudio(null)}
                    style={{ padding: '4px 8px', flexShrink: 0 }}
                  >
                    ✕
                  </button>
                </div>
              )}
            </div>

            {/* File Upload Section */}
            <div style={{ background: 'var(--s50)', borderRadius: 10, padding: 12, flexShrink: 0 }}>
              <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 10 }}>Upload File</div>
              {!uploadedFile ? (
                <div
                  onClick={() => fileInputRef.current?.click()}
                  style={{
                    border: '2px dashed var(--s300)',
                    borderRadius: 8,
                    padding: 12,
                    textAlign: 'center',
                    cursor: 'pointer',
                    transition: 'all .2s',
                  }}
                  onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--s600)'}
                  onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--s300)'}
                >
                  <div style={{ fontSize: 20, marginBottom: 6 }}>📎</div>
                  <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>Click to upload</div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*,audio/*"
                    onChange={handleFileUpload}
                    style={{ display: 'none' }}
                  />
                </div>
              ) : (
                <div style={{ background: '#fff', borderRadius: 8, padding: 10, display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div style={{ fontSize: 16 }}>
                    {uploadedFile.type === 'image' ? '🖼️' : '🎵'}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 10, fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {uploadedFile.name}
                    </div>
                    <div style={{ fontSize: 9, color: 'var(--text-muted)' }}>{uploadedFile.size} KB</div>
                  </div>
                  <button
                    className="btn btn-outline btn-sm"
                    onClick={() => setUploadedFile(null)}
                    style={{ padding: '3px 6px', fontSize: 10, flexShrink: 0 }}
                  >
                    ✕
                  </button>
                </div>
              )}
            </div>

            {/* Description */}
            <div style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }}>
              <label className="form-label" style={{ fontSize: 11, marginBottom: 8 }}>Add Description (Optional)</label>
              <textarea
                className="form-input"
                placeholder="Describe your symptoms..."
                value={description}
                onChange={e => setDescription(e.target.value)}
                style={{ flex: 1, margin: 0, fontSize: 12, resize: 'none', minHeight: 60 }}
              />
            </div>
          </div>

          {/* Send Button - Sticky at bottom */}
          <div style={{ display: 'flex', gap: 8, marginTop: 14, flexShrink: 0 }}>
            <button
              className="btn btn-primary"
              onClick={handleSendMedia}
              disabled={!recordedAudio && !uploadedFile}
              style={{ flex: 1, opacity: recordedAudio || uploadedFile ? 1 : 0.5, cursor: recordedAudio || uploadedFile ? 'pointer' : 'not-allowed', fontSize: 12 }}
            >
              <Icon name="send" size={12} /> Send
            </button>
            {(recordedAudio || uploadedFile) && (
              <button
                className="btn btn-outline"
                onClick={clearMedia}
                style={{ fontSize: 12 }}
              >
                Clear
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
