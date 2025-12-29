import { initializeApp } from "firebase/app";
import { getAuth, connectAuthEmulator } from "firebase/auth";
import { getFirestore, connectFirestoreEmulator } from "firebase/firestore";
import { getFunctions, connectFunctionsEmulator } from "firebase/functions";

// Demo project configuration for Emulators
const firebaseConfig = {
    apiKey: "demo-api-key",
    authDomain: "demo-college-kart.firebaseapp.com",
    projectId: "demo-college-kart",
    storageBucket: "demo-college-kart.firebasestorage.app",
    messagingSenderId: "123456789",
    appId: "1:123456789:web:abcdef"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const functions = getFunctions(app);

// Use Emulators in development
if (location.hostname === "localhost") {
    console.log("Using Firebase Emulators");
    connectAuthEmulator(auth, "http://localhost:9099");
    connectFirestoreEmulator(db, "localhost", 8080);
    connectFunctionsEmulator(functions, "localhost", 5001);
}

export { auth, db, functions };
