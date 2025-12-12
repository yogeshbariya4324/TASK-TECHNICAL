// lib/storage/index.ts

import { IStorageService } from './StorageService';
import { LocalStorageService } from './LocalStorageService';
// import { S3StorageService } from './S3StorageService'; // जब Cloud Service बनाएं

const storageType = process.env.STORAGE_TYPE || 'LOCAL';

let storageServiceInstance: IStorageService;

switch (storageType) {
    case 'LOCAL':
        storageServiceInstance = new LocalStorageService();
        break;
    // case 'CLOUD_S3':
    //     storageServiceInstance = new S3StorageService();
    //     break;
    default:
        throw new Error(`Unsupported storage type: ${storageType}`);
}

export const StorageService = storageServiceInstance;