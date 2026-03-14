
import { initializeApp } from "firebase/app";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyCdpgyeozZLFuE79O3n1bpemuVsI7nLIJA",
  authDomain: "personalstylist-studio.firebaseapp.com",
  projectId: "personalstylist-studio",
  storageBucket: "personalstylist-studio.appspot.com",
  messagingSenderId: "140784186825",
  appId: "1:140784186825:web:a7455b71dac47b49872418",
  measurementId: "G-40N8DKSEF0"
};

const app = initializeApp(firebaseConfig);
export const storage = getStorage(app);
