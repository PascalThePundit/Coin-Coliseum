import { initializeApp } from 'firebase/app';
import { getFirestore, collection, addDoc, query, orderBy, limit, getDocs, Timestamp } from 'firebase/firestore';
import firebaseConfig from '../config/firebase';

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// Game result interface
export interface GameResult {
  id?: string;
  playerId: string;
  playerName: string;
  gameMode: 'skill' | 'luck';
  aiOpponent: string;
  playerScore: number;
  aiScore: number;
  winner: 'player' | 'ai';
  timestamp: Timestamp;
  roundsPlayed: number;
}

// Save game result to Firestore
export async function saveGameResult(result: Omit<GameResult, 'timestamp'>): Promise<void> {
  try {
    const gameResult: GameResult = {
      ...result,
      timestamp: Timestamp.now()
    };
    
    await addDoc(collection(db, 'gameResults'), gameResult);
    console.log('Game result saved successfully');
  } catch (error) {
    console.error('Error saving game result:', error);
    throw error;
  }
}

// Get recent game results
export async function getRecentGameResults(limitCount: number = 10): Promise<GameResult[]> {
  try {
    const q = query(
      collection(db, 'gameResults'),
      orderBy('timestamp', 'desc'),
      limit(limitCount)
    );
    
    const querySnapshot = await getDocs(q);
    const results: GameResult[] = [];
    
    querySnapshot.forEach((doc) => {
      const data = doc.data() as GameResult;
      results.push({
        ...data,
        id: doc.id
      });
    });
    
    return results;
  } catch (error) {
    console.error('Error fetching game results:', error);
    throw error;
  }
}

// Get player stats
export async function getPlayerStats(playerId: string): Promise<{
  totalGames: number;
  wins: number;
  losses: number;
  winRate: number;
  favoriteMode: 'skill' | 'luck';
}> {
  try {
    const q = query(collection(db, 'gameResults'));
    const querySnapshot = await getDocs(q);
    
    let totalGames = 0;
    let wins = 0;
    let skillGames = 0;
    let luckGames = 0;
    
    querySnapshot.forEach((doc) => {
      const data = doc.data() as GameResult;
      if (data.playerId === playerId) {
        totalGames++;
        if (data.winner === 'player') {
          wins++;
        }
        if (data.gameMode === 'skill') {
          skillGames++;
        } else {
          luckGames++;
        }
      }
    });
    
    const losses = totalGames - wins;
    const winRate = totalGames > 0 ? (wins / totalGames) * 100 : 0;
    const favoriteMode = skillGames >= luckGames ? 'skill' : 'luck';
    
    return {
      totalGames,
      wins,
      losses,
      winRate,
      favoriteMode
    };
  } catch (error) {
    console.error('Error fetching player stats:', error);
    throw error;
  }
}

export { db };