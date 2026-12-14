/**
 * Simplifiedaction – Auth côté client (token JWT en localStorage)
 * À charger sur toutes les pages pour mettre à jour le header (connecté / invité).
 */
(function () {
  'use strict';

  const STORAGE_KEY = 'simplifiedaction_token';

  function getToken() {
    try {
      return localStorage.getItem(STORAGE_KEY);
    } catch {
      return null;
    }
  }

  function setToken(token) {
    try {
      localStorage.setItem(STORAGE_KEY, token);
      return true;
    } catch {
      return false;
    }
  }

  function removeToken() {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {}
  }

  function updateNav() {
    const guest = document.getElementById('nav-guest');
    const user = document.getElementById('nav-user');
    const loggedIn = !!getToken();
    if (guest) guest.hidden = loggedIn;
    if (user) user.hidden = !loggedIn;
  }

  function initLogout() {
    document.getElementById('btn-logout')?.addEventListener('click', function () {
      removeToken();
      window.location.href = 'index.html';
    });
  }

  function initMenu() {
    const toggle = document.querySelector('.menu-toggle');
    const nav = document.querySelector('.nav');
    if (!toggle || !nav) return;
    toggle.addEventListener('click', function () {
      const open = nav.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', open);
      toggle.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
    });
  }

  function initAuth() {
    initMenu();
    updateNav();
    initLogout();
    // Rappel après un court délai (évite race avec autres scripts / premier rendu)
    setTimeout(updateNav, 50);
    // Mise à jour quand on revient sur l’onglet (ex. connexion dans un autre onglet)
    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'visible') updateNav();
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAuth);
  } else {
    initAuth();
  }

  window.simplifiedAuth = {
    getToken,
    setToken,
    removeToken,
    updateNav
  };
})();
