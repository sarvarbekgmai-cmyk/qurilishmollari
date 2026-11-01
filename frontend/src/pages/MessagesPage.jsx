import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FiSend, FiUser, FiPackage } from 'react-icons/fi';
import { messagesAPI } from '../api';
import useAuthStore from '../store/authStore';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { format } from 'date-fns';

export default function MessagesPage() {
  const { userId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuthStore();

  const [conversations, setConversations] = useState([]);
  const [messages, setMessages] = useState([]);
  const [activePartner, setActivePartner] = useState(null);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(true);
  const [loadingChat, setLoadingChat] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    fetchConversations();
  }, []);

  useEffect(() => {
    if (userId) {
      fetchMessages(userId);
    }
  }, [userId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const fetchConversations = async () => {
    try {
      const { data } = await messagesAPI.getConversations();
      setConversations(data.conversations || []);
      if (!userId && data.conversations?.length > 0) {
        navigate(`/messages/${data.conversations[0].user._id}`);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchMessages = async (targetId) => {
    setLoadingChat(true);
    try {
      const { data } = await messagesAPI.getMessages(targetId);
      setMessages(data.messages || []);
      // activePartner ni topish
      const found = conversations.find((c) => c.user._id === targetId);
      if (found) {
        setActivePartner(found.user);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingChat(false);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!text.trim() || !userId) return;

    try {
      const { data } = await messagesAPI.send({
        receiverId: userId,
        text,
      });
      setMessages((prev) => [...prev, data.message]);
      setText('');
      fetchConversations();
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="py-6 bg-gray-50 dark:bg-gray-950 min-h-[85vh]">
      <div className="page-container h-[75vh]">
        <div className="card h-full flex flex-col md:flex-row overflow-hidden border border-gray-200 dark:border-gray-800">
          {/* Conversation List */}
          <div className="w-full md:w-80 border-r border-gray-100 dark:border-gray-800 flex flex-col h-full bg-white dark:bg-gray-900">
            <div className="p-4 border-b border-gray-100 dark:border-gray-800 font-bold text-gray-900 dark:text-white">
              Suhbatlar
            </div>
            <div className="flex-1 overflow-y-auto divide-y divide-gray-100 dark:divide-gray-800">
              {conversations.length > 0 ? (
                conversations.map((item) => (
                  <div
                    key={item.user._id}
                    onClick={() => navigate(`/messages/${item.user._id}`)}
                    className={`p-4 flex items-center gap-3 cursor-pointer transition-colors ${
                      userId === item.user._id
                        ? 'bg-primary-50 dark:bg-primary-950/40'
                        : 'hover:bg-gray-50 dark:hover:bg-gray-800'
                    }`}
                  >
                    <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-primary-400 to-accent-400 flex items-center justify-center text-white font-bold shrink-0">
                      {item.user.avatar ? (
                        <img src={item.user.avatar} alt="" className="w-full h-full rounded-full object-cover" />
                      ) : (
                        item.user.name?.[0]?.toUpperCase()
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-baseline mb-1">
                        <span className="font-semibold text-sm text-gray-900 dark:text-white truncate">
                          {item.user.name}
                        </span>
                        {item.lastMessage && (
                          <span className="text-[10px] text-gray-400">
                            {format(new Date(item.lastMessage.createdAt), 'HH:mm')}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-gray-500 truncate">
                        {item.lastMessage?.text || 'Yangi suhbat'}
                      </p>
                    </div>
                    {item.unreadCount > 0 && (
                      <span className="w-5 h-5 bg-primary-600 text-white rounded-full text-[10px] flex items-center justify-center font-bold">
                        {item.unreadCount}
                      </span>
                    )}
                  </div>
                ))
              ) : (
                <div className="p-8 text-center text-gray-400 text-sm">
                  Hech qanday suhbat yo'q
                </div>
              )}
            </div>
          </div>

          {/* Active Chat Window */}
          <div className="flex-1 flex flex-col h-full bg-gray-50/50 dark:bg-gray-950">
            {userId ? (
              <>
                {/* Header */}
                <div className="p-4 border-b border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary-400 to-accent-400 flex items-center justify-center text-white font-bold">
                    {activePartner?.avatar ? (
                      <img src={activePartner.avatar} alt="" className="w-full h-full rounded-full object-cover" />
                    ) : (
                      activePartner?.name?.[0]?.toUpperCase() || <FiUser />
                    )}
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-gray-900 dark:text-white">
                      {activePartner?.name || 'Foydalanuvchi'}
                    </h3>
                    <span className="text-[11px] text-emerald-500 font-medium">Onlayn</span>
                  </div>
                </div>

                {/* Messages Body */}
                <div className="flex-1 overflow-y-auto p-4 space-y-3">
                  {loadingChat ? (
                    <div className="flex justify-center py-10"><LoadingSpinner /></div>
                  ) : (
                    messages.map((msg) => {
                      const isMe = msg.sender?._id === user?._id || msg.sender === user?._id;
                      return (
                        <div
                          key={msg._id}
                          className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}
                        >
                          <div
                            className={`max-w-[75%] rounded-2xl p-3 text-sm shadow-sm ${
                              isMe
                                ? 'bg-primary-600 text-white rounded-tr-none'
                                : 'bg-white dark:bg-gray-800 text-gray-900 dark:text-white rounded-tl-none border border-gray-100 dark:border-gray-700'
                            }`}
                          >
                            {msg.listing && (
                              <div className="mb-2 p-2 rounded-lg bg-black/10 flex items-center gap-2 text-xs">
                                <FiPackage />
                                <span className="truncate">{msg.listing.title}</span>
                              </div>
                            )}
                            <p className="leading-relaxed">{msg.text}</p>
                            <span
                              className={`text-[10px] block mt-1 text-right ${
                                isMe ? 'text-white/70' : 'text-gray-400'
                              }`}
                            >
                              {msg.createdAt ? format(new Date(msg.createdAt), 'HH:mm') : ''}
                            </span>
                          </div>
                        </div>
                      );
                    })
                  )}
                  <div ref={messagesEndRef} />
                </div>

                {/* Chat Input */}
                <form
                  onSubmit={handleSendMessage}
                  className="p-3 bg-white dark:bg-gray-900 border-t border-gray-100 dark:border-gray-800 flex gap-2"
                >
                  <input
                    type="text"
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    placeholder="Xabar yozing..."
                    className="input-field flex-1 text-sm py-2"
                  />
                  <button
                    type="submit"
                    className="btn-primary py-2 px-4 flex items-center justify-center shrink-0"
                  >
                    <FiSend className="w-4 h-4" />
                  </button>
                </form>
              </>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-gray-400">
                <FiSend className="w-12 h-12 mb-2 opacity-30" />
                <p>Suhbatlashish uchun chap tomondan kontaktni tanlang</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
