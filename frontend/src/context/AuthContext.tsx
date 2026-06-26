import React, { createContext, useContext, useState, useEffect } from 'react';
import { initializeApp, getApps } from 'firebase/app';
import { 
  getAuth, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut as firebaseSignOut, 
  onAuthStateChanged,
  User as FirebaseUser 
} from 'firebase/auth';

// Firebase Config Template
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID
};

const isFirebaseConfigured = !!(firebaseConfig.apiKey && firebaseConfig.projectId);

let auth: any = null;
if (isFirebaseConfigured && getApps().length === 0) {
  const app = initializeApp(firebaseConfig);
  auth = getAuth(app);
}

export interface UserProfile {
  uid: string;
  email: string;
  name: string;
  role: 'SUPER_ADMIN' | 'CEO' | 'HR' | 'SALES_MANAGER' | 'ACCOUNTS_MANAGER' | 'TEAM_LEAD' | 'EMPLOYEE' | 'INTERN';
}

interface AuthContextType {
  user: UserProfile | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, name: string, role: string) => Promise<void>;
  logout: () => Promise<void>;
  getIdToken: () => Promise<string | null>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  const getIdToken = async () => {
    if (!auth || !auth.currentUser) return null;
    return auth.currentUser.getIdToken();
  };

  useEffect(() => {
    if (auth) {
      const unsubscribe = onAuthStateChanged(auth, async (firebaseUser: FirebaseUser | null) => {
        if (firebaseUser) {
          try {
            const tokenResult = await firebaseUser.getIdTokenResult();
            const role = (tokenResult.claims.role as any) || 'EMPLOYEE';

            const savedProfile = localStorage.getItem(`profile_${firebaseUser.uid}`);
            if (savedProfile) {
              const parsed = JSON.parse(savedProfile);
              setUser({
                ...parsed,
                role
              });
            } else {
              const defaultProf: UserProfile = {
                uid: firebaseUser.uid,
                email: firebaseUser.email || '',
                name: firebaseUser.displayName || 'Enterprise User',
                role
              };
              setUser(defaultProf);
            }
          } catch (error) {
            console.error('Error fetching custom claims:', error);
            const savedProfile = localStorage.getItem(`profile_${firebaseUser.uid}`);
            if (savedProfile) {
              setUser(JSON.parse(savedProfile));
            } else {
              const defaultProf: UserProfile = {
                uid: firebaseUser.uid,
                email: firebaseUser.email || '',
                name: firebaseUser.displayName || 'Enterprise User',
                role: 'EMPLOYEE'
              };
              setUser(defaultProf);
            }
          }
        } else {
          setUser(null);
        }
        setLoading(false);
      });
      return unsubscribe;
    } else {
      setLoading(false);
    }
  }, []);

  const login = async (email: string, password: string) => {
    setLoading(true);
    try {
      if (auth) {
        await signInWithEmailAndPassword(auth, email, password);
      } else {
        throw new Error('Firebase Auth is not initialized');
      }
    } finally {
      setLoading(false);
    }
  };

  const register = async (email: string, password: string, name: string, role: string) => {
    setLoading(true);
    try {
      if (auth) {
        const cred = await createUserWithEmailAndPassword(auth, email, password);
        const newProfile: UserProfile = {
          uid: cred.user.uid,
          email,
          name,
          role: role.toUpperCase() as any
        };
        localStorage.setItem(`profile_${cred.user.uid}`, JSON.stringify(newProfile));
        setUser(newProfile);
      } else {
        throw new Error('Firebase Auth is not initialized');
      }
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    setLoading(true);
    try {
      if (auth) {
        await firebaseSignOut(auth);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, getIdToken }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
