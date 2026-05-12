import React, { useState, useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import './App.css';

const SOCKET_SERVER_URL = 'https://syncboard-lsgt.onrender.com';

function App() {
  const [userName, setUserName] = useState('');
  const [isNameSet, setIsNameSet] = useState(false);
  const [boardState, setBoardState] = useState({
    todo: [],
    inProgress: [],
    done: []
  });
  const [activeUsers, setActiveUsers] = useState([]);
  const [activeDrags, setActiveDrags] = useState(null); // { cardId, userName }
  
  const socketRef = useRef(null);

  useEffect(() => {
    if (!isNameSet) return;

    socketRef.current = io(SOCKET_SERVER_URL);
    const socket = socketRef.current;

    socket.on('connect', () => {
      socket.emit('user-join', userName);
    });

    socket.on('init-state', ({ boardState, activeUsers }) => {
      setBoardState(boardState);
      setActiveUsers(activeUsers);
    });

    socket.on('user-list-update', (users) => {
      setActiveUsers(users);
    });

    socket.on('board-update', (newState) => {
      setBoardState(newState);
    });

    socket.on('card-dragging', (data) => {
      setActiveDrags(data);
    });

    return () => {
      socket.disconnect();
    };
  }, [isNameSet, userName]);

  const handleNameSubmit = (e) => {
    e.preventDefault();
    const name = e.target.name.value.trim();
    if (name) {
      setUserName(name);
      setIsNameSet(true);
    }
  };

  const handleDragStart = (e, cardId, columnId) => {
    e.dataTransfer.setData('cardId', cardId);
    e.dataTransfer.setData('sourceColumn', columnId);
    socketRef.current?.emit('card-dragging', { cardId, userName });
  };

  const handleDragEnd = () => {
    socketRef.current?.emit('card-dragging', null);
  };

  const handleDrop = (e, targetColumnId) => {
    e.preventDefault();
    const cardId = e.dataTransfer.getData('cardId');
    const sourceColumnId = e.dataTransfer.getData('sourceColumn');

    if (!cardId || !sourceColumnId || sourceColumnId === targetColumnId) return;

    const sourceColumn = [...(boardState[sourceColumnId] || [])];
    const targetColumn = [...(boardState[targetColumnId] || [])];

    const cardIndex = sourceColumn.findIndex(c => c.id === cardId);
    if (cardIndex === -1) return;

    const [card] = sourceColumn.splice(cardIndex, 1);
    targetColumn.push(card);

    const newState = {
      ...boardState,
      [sourceColumnId]: sourceColumn,
      [targetColumnId]: targetColumn
    };

    setBoardState(newState);
    socketRef.current?.emit('board-update', newState);
    socketRef.current?.emit('card-dragging', null);
  };

  const handleDragOver = (e) => {
    e.preventDefault(); // Necessary to allow dropping
  };

  const addCard = (columnId) => {
    const title = prompt('Enter task title:');
    if (!title) return;
    const description = prompt('Enter task description (optional):');
    
    const newCard = {
      id: Math.random().toString(36).substr(2, 9),
      title,
      description
    };

    const newState = {
      ...boardState,
      [columnId]: [...(boardState[columnId] || []), newCard]
    };

    setBoardState(newState);
    socketRef.current?.emit('board-update', newState);
  };

  const deleteCard = (columnId, cardId) => {
    const newState = {
      ...boardState,
      [columnId]: boardState[columnId].filter(c => c.id !== cardId)
    };

    setBoardState(newState);
    socketRef.current?.emit('board-update', newState);
  };

  if (!isNameSet) {
    return (
      <div className="overlay">
        <div className="prompt-box">
          <h2>Welcome to SyncBoard</h2>
          <form onSubmit={handleNameSubmit}>
            <input type="text" name="name" placeholder="Enter your name" autoFocus required />
            <button type="submit">Join Board</button>
          </form>
        </div>
      </div>
    );
  }

  const columns = [
    { id: 'todo', title: 'To Do' },
    { id: 'inProgress', title: 'In Progress' },
    { id: 'done', title: 'Done' }
  ];

  return (
    <div className="app-container">
      <header className="header">
        <h1>SyncBoard</h1>
        <div className="users-list">
          {activeUsers.map((user, idx) => (
            <div key={idx} className="user-badge">
              <span className="user-dot"></span>
              {user}
            </div>
          ))}
        </div>
      </header>

      <div className="kanban-board">
        {columns.map(col => (
          <div 
            key={col.id} 
            className="column"
            onDrop={(e) => handleDrop(e, col.id)}
            onDragOver={handleDragOver}
          >
            <div className="column-header">
              {col.title}
              <span className="count">{boardState[col.id]?.length || 0}</span>
            </div>
            
            <div className="card-list">
              {boardState[col.id]?.map(card => {
                const isBeingDraggedByOther = activeDrags && activeDrags.cardId === card.id && activeDrags.userName !== userName;
                
                return (
                  <div
                    key={card.id}
                    className={`card ${isBeingDraggedByOther ? 'highlighted' : ''}`}
                    draggable
                    onDragStart={(e) => handleDragStart(e, card.id, col.id)}
                    onDragEnd={handleDragEnd}
                  >
                    {isBeingDraggedByOther && (
                      <div className="drag-indicator">{activeDrags.userName} is dragging...</div>
                    )}
                    <button className="delete-btn" onClick={() => deleteCard(col.id, card.id)}>✕</button>
                    <div className="card-title">{card.title}</div>
                    {card.description && <div className="card-description">{card.description}</div>}
                  </div>
                );
              })}
            </div>
            
            <button className="add-card-btn" onClick={() => addCard(col.id)}>
              + Add Card
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export default App;
