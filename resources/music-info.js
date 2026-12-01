"use strict";

(() => {
  const button = document.querySelector("#music-info-button");
  const dialog = document.querySelector("#music-info-dialog");
  button.addEventListener("click", () => {
    if (!dialog.open) dialog.showModal();
  });
  dialog.addEventListener("close", () => button.focus({ preventScroll: true }));
})();
