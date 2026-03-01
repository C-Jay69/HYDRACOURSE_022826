import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDP0M5MqLDRQ8nFbzb0QnDu9aNIWvtFAfs",
  authDomain: "hydra-course.firebaseapp.com",
  projectId: "hydra-course",
  storageBucket: "hydra-course.firebasestorage.app",
  messagingSenderId: "9867543084",
  appId: "1:9867543084:web:f7ab5b449a3acbdb348789"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
