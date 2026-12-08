/**
 * Phase 3 Service: Multiplayer Competitive Arena Room Manager
 * Manages invite-code rooms, participant status, and Dual-Pipeline (AC + AST Optimality) ranking.
 */
const rooms = new Map();

function generateRoomCode() {
  return Math.random().toString(36).substring(2, 8).toUpperCase();
}

function createRoom({ hostUser, problemId }) {
  const roomCode = generateRoomCode();
  const room = {
    roomCode,
    problemId,
    hostUserId: hostUser.userId,
    createdAt: new Date().toISOString(),
    participants: [
      {
        userId: hostUser.userId,
        name: hostUser.name,
        status: 'CODING',
        verdict: null,
        masteryOutcome: null,
        detectedPattern: null,
        pasteCount: 0,
        submittedAt: null,
      },
    ],
  };
  rooms.set(roomCode, room);
  return room;
}

function getRoom(roomCode) {
  return rooms.get(String(roomCode || '').toUpperCase()) || null;
}

module.exports = {
  createRoom,
  getRoom,
};
