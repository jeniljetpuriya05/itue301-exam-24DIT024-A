import { EventEmitter } from 'node:events';

class ParcelEventEmitter extends EventEmitter {}

// Single shared EventEmitter instance across the backend process
export const parcelEvents = new ParcelEventEmitter();
