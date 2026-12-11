import { useSyncExternalStore } from 'react';
import { store, type StoreState } from '../lib/store';
export const useStore = (): StoreState => useSyncExternalStore(store.subscribe, store.get);
