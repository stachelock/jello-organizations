import { getFirestore } from 'firebase/firestore';
import app from './app';

export const firestore = getFirestore(app);

// Re-export commonly used Firestore utilities for convenience
export {
  collection,
  doc,
  query,
  where,
  orderBy,
  limit,
  startAfter,
  onSnapshot,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  addDoc,
  Timestamp,
  serverTimestamp,
  arrayUnion,
  arrayRemove,
  increment,
  writeBatch,
  runTransaction,
  type Query,
  type CollectionReference,
  type DocumentReference,
  type DocumentData,
  type WhereFilterOp,
  type OrderByDirection,
} from 'firebase/firestore';

