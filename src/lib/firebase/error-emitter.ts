import { EventEmitter } from 'events';

// This is a simple event emitter that allows us to broadcast errors
// from our Firestore client functions to a listener component.
export const errorEmitter = new EventEmitter();
