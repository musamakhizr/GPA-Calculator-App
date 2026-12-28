import { loadRecord } from './data/recordRepository';
import { createStore } from './kit/data/createStore';

export const { DataProvider, useData } = createStore(loadRecord);
