// 📡 Trading signals: https://194-242-56-10.sslip.io/m/gh
'use strict';

const { contextBridge } = require('electron');

contextBridge.exposeInMainWorld('qtradeDesktop', Object.freeze({
  platform: process.platform,
}));
