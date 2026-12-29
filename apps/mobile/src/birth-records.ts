import * as secure from 'expo-secure-store';
import { birthRecordStore } from '@naazhi/core';

const options = {
  keychainService: 'app.naazhi.birth.v1',
  keychainAccessible: secure.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
};
export const birthRecords = birthRecordStore({
  read: (key) => secure.getItemAsync(key, options),
  write: (key, value) => secure.setItemAsync(key, value, options),
  remove: (key) => secure.deleteItemAsync(key, options),
});
