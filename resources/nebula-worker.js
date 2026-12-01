/* global buildNebulaField */
"use strict";

importScripts("galaxy-volume.js", "nebula-view.js");

self.onmessage = ({ data: target }) => {
  const field = buildNebulaField(target);
  self.postMessage(field, [field.data.buffer]);
};
