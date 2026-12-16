import { CHAT_ROOMS, DEFAULT_ROOM_ID } from '../constants/rooms.js';

export const initialAppState = {
  theme: 'dark',
  activeRoom: DEFAULT_ROOM_ID,
  rooms: CHAT_ROOMS,
  messagesByRoom: {
    'community-appeal-hub': [],
    'hen-ho-nhung-khong-yeu': [],
  },
  user: null,
  drawerOpen: false,
};

export function appReducer(state, action) {
  switch (action.type) {
    case 'SET_ROOM': {
      const exists = state.rooms.some((room) => room.id === action.payload);
      if (!exists) return state;
      return {
        ...state,
        activeRoom: action.payload,
        drawerOpen: false,
      };
    }

    case 'SET_THEME':
      return {
        ...state,
        theme: action.payload === 'light' ? 'light' : 'dark',
      };

    case 'TOGGLE_DRAWER':
      return {
        ...state,
        drawerOpen:
          typeof action.payload === 'boolean'
            ? action.payload
            : !state.drawerOpen,
      };

    case 'SET_USER':
      return {
        ...state,
        user: action.payload ?? null,
      };

    case 'SET_ROOM_MESSAGES': {
      const { roomId, messages } = action.payload || {};
      if (!roomId || !Array.isArray(messages)) return state;
      return {
        ...state,
        messagesByRoom: {
          ...state.messagesByRoom,
          [roomId]: messages,
        },
      };
    }

    case 'APPEND_MESSAGE': {
      const message = action.payload;
      if (!message || !message.roomId) return state;
      const roomMessages = state.messagesByRoom[message.roomId] || [];
      if (
        message._id &&
        roomMessages.some((existing) => existing._id === message._id)
      ) {
        return state;
      }
      return {
        ...state,
        messagesByRoom: {
          ...state.messagesByRoom,
          [message.roomId]: [...roomMessages, message],
        },
      };
    }

    default:
      return state;
  }
}
