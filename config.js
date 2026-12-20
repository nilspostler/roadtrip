/* ===== Faro → Gdańsk · Konfiguration =====
   tripId nicht ändern (beide Geräte müssen dieselbe haben). */
window.RT_CONFIG = {
  tripId: "faro-gdansk-2027",
  firebase: {
    apiKey: "AIzaSyAA9nqscnfbY090QJO7bKBrKdn8j8gm2MY",
    authDomain: "roadtrip-app-88d78.firebaseapp.com",
    projectId: "roadtrip-app-88d78",
    storageBucket: "roadtrip-app-88d78.firebasestorage.app",
    messagingSenderId: "568303840749",
    appId: "1:568303840749:web:aae431f115d0a8fbd48be4"
  }
};
/* Lädt die Zusatzfunktionen (echte Karte, Vorschläge, Poster).
   Zurück zur alten App: extras.js auf GitHub löschen. */
(function(){var go=function(){var s=document.createElement('script');s.src='extras.js?v=4';document.head.appendChild(s)};
if(document.readyState==='complete')go();else window.addEventListener('load',go)})();
