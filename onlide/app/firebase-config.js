
const firebaseConfig = {
    apiKey: "AIzaSyAi6WzFAy1Fe4pO_6Cxv8fslUesXrcWYeQ",
    authDomain:  "onlide-7eca0.firebaseapp.com",
    projectId:  "onlide-7eca0",
    storageBucket:  "onlide-7eca0.appspot.com",
    messagingSenderId: "564987054304",
    appId: "1:564987054304:web:ce22b921c262a78b332885"
    //,measurementId: "G-QJ01SMPDBC"
  };
  // Initialize Firebase
  firebase.initializeApp(firebaseConfig);
  const db = firebase.firestore();
  const auth = firebase.auth();


