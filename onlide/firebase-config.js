// Import Firebase modules
//import { initializeApp } from 'firebase/app';
//import { getFirestore, connectFirestoreEmulator } from 'firebase/firestore';
//import { getAuth, connectAuthEmulator } from 'firebase/auth';

// Enable offline persistence
/*firebase.firestore().enablePersistence()
  .catch(function(err) {
    if (err.code == 'failed-precondition'){
      // Multiple tabs open, persistence can only be enabled in one tab at a a time.
      console.error("Failed precondition error:", err);
    } else if (err.code == 'unimplemented') {
      // The current browser does not support all of the features required to enable persistence
      console.error("Browser does not support persistence:", err);
    }
  });*/

// Firebase configuration
const firebaseConfig = {
    apiKey: "AIzaSyAi6WzFAy1Fe4pO_6Cxv8fslUesXrcWYeQ",
    authDomain:  "onlide-7eca0.firebaseapp.com",
    projectId:  "onlide-7eca0",
    storageBucket:  "onlide-7eca0.appspot.com",
    messagingSenderId: "564987054304",
    appId: "1:564987054304:web:ce22b921c262a78b332885",
    measurementId: "G-QJ01SMPDBC"
  };
// Initialize Firebase
let app;
try {
  alert('b app ');
  app = initializeApp(firebaseConfig);
  alert('app');
} catch (error) {
    console.error('Error initializing Firebase: ', error.message);
    alert('Failed to initialize Firebase. Please check your configuration.');
    throw error; // Re-throw error to handle it later
    
    
}


let db;
try {
    db = getFirestore(app);
    alert('db');
} catch (error) {
    console.error('Error getting Firestore instance: ', error.message);
    alert('Failed to get Firestore instance. Please try again.');
    throw error; // Re-throw error to handle it later
}
let auth;
try {
    auth = getFirestore(app);
    alert('auth');
} catch (error) {
    console.error('Error getting Firestore instance: ', error.message);
    alert('Failed to get Firestore instance. Please try again.');
    throw error; // Re-throw error to handle it later
}


if(window.location.hostname === 'localhost'){
  connectFirestoreEmulator(db,'localhost',8080);
  connectAuthEmulator(auth,'http://localhost:9099');
}

//export { auth, db };


